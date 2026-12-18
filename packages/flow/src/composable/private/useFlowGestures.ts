import { clamp } from '@basmilius/utils';
import { onBeforeUnmount, onMounted, type Ref, ref, type ShallowRef, watchEffect } from 'vue';
import type { FluxFlowContext, FluxFlowPosition } from '~flux/flow/data';

// WebKit-only: Safari reports a trackpad pinch as a gesture instead of the
// ctrl + wheel every other browser sends, so it is missing from the DOM lib.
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

// A press that lands on an interactive control inside a card must keep its own
// click: starting a pan captures the pointer and would swallow it. Opt any other
// content out of panning with a `data-nopan` attribute.
const NO_PAN_SELECTOR = 'a, button, input, select, textarea, label, [role="button"], [role="switch"], [contenteditable], [data-nopan]';

// How long after the last wheel or gesture event the flow keeps claiming the
// gesture. macOS keeps sending events through its momentum tail, and letting the
// page take those over mid-glide is what makes a nested canvas feel like it slips.
const GESTURE_TAIL = 140;

// A wheel event in line or page mode carries steps, not pixels.
const LINE_HEIGHT = 16;

// Turns a pinch (or ctrl + wheel) delta into a zoom factor.
const ZOOM_INTENSITY = 0.0075;

/**
 * The pointer, wheel and pinch handling of an interactive flow. Panning runs
 * through `panBounded`, so a two-finger scroll hands itself back to the page
 * once the flow rests against its own edge.
 */
export default function useFlowGestures(options: FlowGesturesOptions): FlowGestures {
    const {clip, controller} = options;

    const isPanning = ref(false);
    const isGesturing = ref(false);

    // Every pointer pressed on the canvas, by id. One pans, two pinch; a pointer
    // only ever moves by the distance from its own previous position.
    const pointers = new Map<number, FluxFlowPosition>();

    let pinch: { distance: number; center: FluxFlowPosition } | null = null;
    let gestureTimer = 0;
    let gestureScale = 1;

    // A pan and a pinch both steer the viewport by hand, which is what the canvas
    // reads to drop its animation and follow along instead.
    watchEffect(() => controller.setTracking(isPanning.value || isGesturing.value));

    onMounted(() => {
        // Bound by hand: gesture events are WebKit-only, so Vue has no template
        // listener for them, and they must not be passive to keep Safari from
        // zooming the page instead of the flow.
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

        // A third finger is tracked, but only the first two steer the pinch.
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

        // The fingers that stay keep panning or pinching from where they are now,
        // so lifting one never makes the viewport jump.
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

        // A trackpad pinch arrives as a wheel with ctrl held, the same shape as
        // ctrl/cmd + wheel on a mouse, so both zoom towards the pointer.
        if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            keepGesture();

            // A mouse notch reports a far coarser delta than a trackpad does, so
            // it is capped at a single `zoomStep`: one notch then moves exactly as
            // far as the zoom buttons, while a pinch stays continuous.
            const limit = Math.log(1 + options.zoomStep()) / ZOOM_INTENSITY;
            controller.zoomAt(event.clientX, event.clientY, Math.exp(-clamp(deltaY, -limit, limit) * ZOOM_INTENSITY));

            return;
        }

        const {x, y} = controller.panBounded(-deltaX, -deltaY);

        // Two fingers pan the canvas, but only for as long as it has somewhere to
        // go. Once it rests against its own edge the event is left alone and the
        // page scrolls on, unless this gesture already started out panning.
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

        // iOS reports a touch pinch as a gesture too, but the pointers already
        // steer that one.
        if (pointers.size >= 2) {
            return;
        }

        // Safari reports the scale of the whole gesture, so each step is what it
        // grew by since the previous one.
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
