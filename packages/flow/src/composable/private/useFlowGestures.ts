import { clamp } from '@basmilius/utils';
import { onBeforeUnmount, onMounted, type Ref, ref, type ShallowRef, watchEffect } from 'vue';
import type { FluxFlowContext, FluxFlowPosition } from '~flux/flow/data';

// Safari reports a trackpad pinch as a gesture event, other browsers send ctrl + wheel.
// The event is WebKit-only, so the DOM lib has no type for it.
type GestureEvent = Event & {
    readonly scale: number;
    readonly clientX: number;
    readonly clientY: number;
};

type FlowGesturesOptions = {
    readonly clip: Readonly<ShallowRef<HTMLElement | null>>;
    readonly controller: FluxFlowContext;
    isInteractive(): boolean;
    zoomStep(): number;
};

type FlowGestures = {
    readonly isPanning: Readonly<Ref<boolean>>;
    onPointerDown(event: PointerEvent): void;
    onPointerMove(event: PointerEvent): void;
    onPointerUp(event: PointerEvent): void;
    onWheel(event: WheelEvent): void;
};

// A pan captures the pointer, and that suppresses the click on a control inside a card.
const NO_PAN_SELECTOR = 'a, button, input, select, textarea, label, [role="button"], [role="switch"], [contenteditable], [data-nopan]';

// The time in ms the flow keeps a gesture after its last event. macOS sends momentum
// events after the fingers lift, and without this the page scrolls on those.
const GESTURE_TAIL = 140;

const LINE_HEIGHT = 16;
const ZOOM_INTENSITY = 0.0075;

export default function useFlowGestures(options: FlowGesturesOptions): FlowGestures {
    const {clip, controller} = options;

    const isPanning = ref(false);
    const isGesturing = ref(false);

    const pointers = new Map<number, FluxFlowPosition>();

    let pinch: { distance: number; center: FluxFlowPosition } | null = null;
    let gestureTimer = 0;
    let gestureScale = 1;

    watchEffect(() => controller.setTracking(isPanning.value || isGesturing.value));

    onMounted(() => {
        // Vue has no template listener type for the WebKit-only gesture events.
        // A passive listener cannot stop Safari from zooming the page.
        clip.value?.addEventListener('gesturestart', onGestureStart, {passive: false});
        clip.value?.addEventListener('gesturechange', onGestureChange, {passive: false});
    });

    onBeforeUnmount(() => {
        window.clearTimeout(gestureTimer);
        clip.value?.removeEventListener('gesturestart', onGestureStart);
        clip.value?.removeEventListener('gesturechange', onGestureChange);
    });

    function keepGesture(): void {
        isGesturing.value = true;
        window.clearTimeout(gestureTimer);
        gestureTimer = window.setTimeout(() => (isGesturing.value = false), GESTURE_TAIL);
    }

    function wheelScale(deltaMode: number): number {
        switch (deltaMode) {
            case WheelEvent.DOM_DELTA_LINE:
                return LINE_HEIGHT;
            case WheelEvent.DOM_DELTA_PAGE:
                return clip.value?.clientHeight ?? 0;
            default:
                return 1;
        }
    }

    function onPointerDown(event: PointerEvent): void {
        if (!options.isInteractive() || event.button !== 0) {
            return;
        }

        if (event.target instanceof Element && event.target.closest(NO_PAN_SELECTOR)) {
            return;
        }

        pointers.set(event.pointerId, {x: event.clientX, y: event.clientY});
        isPanning.value = true;
        clip.value?.setPointerCapture(event.pointerId);

        if (pointers.size === 2) {
            pinch = measurePinch();
        }
    }

    function onPointerMove(event: PointerEvent): void {
        const previous = pointers.get(event.pointerId);

        if (!previous) {
            return;
        }

        pointers.set(event.pointerId, {x: event.clientX, y: event.clientY});

        if (pointers.size === 1) {
            controller.panBounded(event.clientX - previous.x, event.clientY - previous.y);

            return;
        }

        const next = measurePinch();

        if (!pinch || !next) {
            return;
        }

        controller.panBounded(next.center.x - pinch.center.x, next.center.y - pinch.center.y);
        controller.zoomAt(next.center.x, next.center.y, next.distance / pinch.distance);
        pinch = next;
    }

    function onPointerUp(event: PointerEvent): void {
        if (!pointers.delete(event.pointerId)) {
            return;
        }

        clip.value?.releasePointerCapture(event.pointerId);

        pinch = pointers.size >= 2 ? measurePinch() : null;
        isPanning.value = pointers.size > 0;
    }

    function measurePinch(): { distance: number; center: FluxFlowPosition } | null {
        const [first, second] = pointers.values();

        if (!first || !second) {
            return null;
        }

        return {
            distance: Math.max(Math.hypot(second.x - first.x, second.y - first.y), 1),
            center: {x: (first.x + second.x) / 2, y: (first.y + second.y) / 2}
        };
    }

    function onWheel(event: WheelEvent): void {
        if (!options.isInteractive()) {
            return;
        }

        const scale = wheelScale(event.deltaMode);
        const deltaX = event.deltaX * scale;
        const deltaY = event.deltaY * scale;

        // Browsers report a trackpad pinch as a wheel event with ctrlKey set.
        if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            keepGesture();

            // A mouse wheel reports a much larger delta than a trackpad.
            // The limit makes one wheel notch zoom at most one `zoomStep`.
            const limit = Math.log(1 + options.zoomStep()) / ZOOM_INTENSITY;

            controller.zoomAt(event.clientX, event.clientY, Math.exp(-clamp(deltaY, -limit, limit) * ZOOM_INTENSITY));

            return;
        }

        const {x, y} = controller.panBounded(-deltaX, -deltaY);

        if (x === 0 && y === 0 && !isGesturing.value) {
            return;
        }

        event.preventDefault();
        keepGesture();
    }

    function onGestureStart(event: Event): void {
        if (!options.isInteractive()) {
            return;
        }

        event.preventDefault();
        gestureScale = 1;
        keepGesture();
    }

    function onGestureChange(event: Event): void {
        if (!options.isInteractive()) {
            return;
        }

        event.preventDefault();
        keepGesture();

        // iOS also reports a touch pinch as a gesture, and onPointerMove already handles that one.
        if (pointers.size >= 2) {
            return;
        }

        // Safari reports the scale since the start of the gesture, not since the previous event.
        const {scale, clientX, clientY} = event as GestureEvent;

        controller.zoomAt(clientX, clientY, scale / gestureScale);
        gestureScale = scale;
    }

    return {
        isPanning,
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onWheel
    };
}
