import { animationFrameDebounce } from '@basmilius/utils';
import { getFocusableElements, isSSR } from '@flux-ui/internals';
import { type ComponentPublicInstance, inject, nextTick, onMounted, onUnmounted, provide, ref, type Ref, watch } from 'vue';
import { type FluxMenuFlyoutCone, type FluxMenuFlyoutEntry, type FluxMenuFlyoutInjection, FluxMenuFlyoutInjectionKey, type FluxMenuFlyoutPointer } from '~flux/components/data';

// How far (ms) the cone apex lags behind the pointer. With the previous frame as apex, the cone
// collapses during slow diagonal moves.
const TRAIL_LAG = 90;

const EMA_ALPHA = 0.3;
const MAX_SAMPLE_DT = 100;
const CONE_EDGE_BUFFER = 9;
const VELOCITY_BUFFER_SCALE = 15;
const MAX_VELOCITY_BUFFER = 30;

// How long (ms) after leaving a popup the return cone holds it open. A time window also covers slow or
// paused moves, which a velocity check would miss.
const RETURN_WINDOW = 400;

type FluxMenuFlyoutConeGeometry = {
    readonly edgeX: number;
    readonly bx: number;
    readonly by: number;
    readonly cx: number;
    readonly cy: number;
};

let flyoutId = 0;

export type UseMenuFlyoutProviderOptions = {
    readonly onCloseAll?: () => void;
};

export type UseMenuFlyoutOptions = {
    readonly triggerRef: Ref<ComponentPublicInstance | HTMLElement | null>;
    readonly popupRef: Ref<ComponentPublicInstance | HTMLElement | null>;
    readonly disabled?: Ref<boolean>;
};

export type UseMenuFlyoutReturn = {
    readonly context: FluxMenuFlyoutInjection | null;
    readonly cone: Ref<FluxMenuFlyoutCone | null>;
    readonly isOpen: Ref<boolean>;
    closeAll(): void;
    focusTrigger(): void;
    onPopupKeydown(evt: KeyboardEvent): void;
    onTriggerClick(evt: MouseEvent): void;
    onTriggerKeydown(evt: KeyboardEvent): void;
};

/**
 * Provides one shared context for a whole menu tree. Submenu popups are teleported, so click-outside and
 * close-all cannot find them through the DOM.
 */
export function useMenuFlyoutProvider(options: UseMenuFlyoutProviderOptions): FluxMenuFlyoutInjection {
    const {onCloseAll} = options;
    const entries = new Set<FluxMenuFlyoutEntry>();

    const pointer = ref<FluxMenuFlyoutPointer>({x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, speed: 0});
    const pointerType = ref('');
    const activeCone = ref<FluxMenuFlyoutCone | null>(null);
    const keyboardStack = ref<number[]>([]);

    let pointerX = 0;
    let pointerY = 0;

    const trail: { t: number; x: number; y: number }[] = [];
    let lastFlushTime = 0;
    let emaVx = 0;
    let emaVy = 0;

    function resetTracking(): void {
        trail.length = 0;
        lastFlushTime = 0;
        emaVx = 0;
        emaVy = 0;
    }

    // pointermove can fire several times per frame, and every entry reads layout when the pointer ref changes.
    const flushPointer = animationFrameDebounce(() => {
        const now = performance.now();
        const previous = pointer.value;
        const dt = lastFlushTime === 0 ? 0 : now - lastFlushTime;

        if (dt > MAX_SAMPLE_DT) {
            emaVx = 0;
            emaVy = 0;
            trail.length = 0;
        } else if (dt > 0) {
            const instVx = (pointerX - previous.x) / dt;
            const instVy = (pointerY - previous.y) / dt;
            emaVx = emaVx * (1 - EMA_ALPHA) + instVx * EMA_ALPHA;
            emaVy = emaVy * (1 - EMA_ALPHA) + instVy * EMA_ALPHA;
        }

        trail.push({t: now, x: pointerX, y: pointerY});

        const cutoff = now - TRAIL_LAG;

        while (trail.length > 1 && trail[1].t <= cutoff) {
            trail.shift();
        }

        const anchor = trail[0];
        lastFlushTime = now;

        pointer.value = {
            x: pointerX,
            y: pointerY,
            tx: anchor.x,
            ty: anchor.y,
            vx: emaVx,
            vy: emaVy,
            speed: Math.hypot(emaVx, emaVy)
        };
    });

    function onPointerMove(evt: PointerEvent): void {
        pointerX = evt.clientX;
        pointerY = evt.clientY;
        flushPointer();
    }

    function onPointerDown(evt: PointerEvent): void {
        pointerType.value = evt.pointerType;
    }

    function startTracking(): void {
        if (isSSR) {
            return;
        }

        resetTracking();

        window.addEventListener('pointermove', onPointerMove, {capture: true, passive: true});
        window.addEventListener('pointerdown', onPointerDown, {capture: true, passive: true});
    }

    function stopTracking(): void {
        if (isSSR) {
            return;
        }

        resetTracking();

        window.removeEventListener('pointermove', onPointerMove, {capture: true});
        window.removeEventListener('pointerdown', onPointerDown, {capture: true});
    }

    // Each popup teleports to <body> or to the modal dialog around it, so a grandparent popup never
    // contains a grandchild trigger in the DOM.
    function parentFlyoutOf(node: Node): FluxMenuFlyoutEntry | null {
        for (const entry of entries) {
            if (!entry.isOpen.value) {
                continue;
            }

            const popup = entry.getPopup();

            if (popup && popup.contains(node)) {
                return entry;
            }
        }

        return null;
    }

    const context: FluxMenuFlyoutInjection = {
        pointer,
        pointerType,
        activeCone,
        keyboardStack,

        register(entry: FluxMenuFlyoutEntry): void {
            if (entries.size === 0) {
                startTracking();
            }

            entries.add(entry);
        },

        unregister(entry: FluxMenuFlyoutEntry): void {
            entries.delete(entry);

            if (entries.size === 0) {
                stopTracking();
                activeCone.value = null;
            }
        },

        closeOthers(self: FluxMenuFlyoutEntry): void {
            const ancestors = new Set<FluxMenuFlyoutEntry>();

            let node: HTMLElement | null = self.getTrigger();
            let guard = entries.size;

            while (node && guard-- > 0) {
                const parent = parentFlyoutOf(node);

                if (!parent || ancestors.has(parent)) {
                    break;
                }

                ancestors.add(parent);
                node = parent.getTrigger();
            }

            for (const entry of entries) {
                if (entry === self || !entry.isOpen.value || ancestors.has(entry)) {
                    continue;
                }

                entry.close();
            }
        },

        hasOpenDescendant(self: FluxMenuFlyoutEntry): boolean {
            const popup = self.getPopup();

            if (!popup) {
                return false;
            }

            for (const entry of entries) {
                if (entry === self || !entry.isOpen.value) {
                    continue;
                }

                const trigger = entry.getTrigger();

                if (trigger && popup.contains(trigger)) {
                    return true;
                }
            }

            return false;
        },

        isAimingAtOpenSubmenu(askTrigger: HTMLElement | null): boolean {
            const pointerState = pointer.value;

            for (const entry of entries) {
                if (!entry.isOpen.value) {
                    continue;
                }

                const trigger = entry.getTrigger();
                const popup = entry.getPopup();

                if (!trigger || !popup) {
                    continue;
                }

                // The cone of an ancestor must not block its own descendants from opening.
                if (askTrigger && popup.contains(askTrigger)) {
                    continue;
                }

                const t = trigger.getBoundingClientRect();
                const r = popup.getBoundingClientRect();

                // Without wasRecentlyInside() a vertical move through the column would keep siblings open.
                if (isAimingForward(pointerState, t, r) || (entry.wasRecentlyInside() && isAimingReturn(pointerState, t, r))) {
                    return true;
                }
            }

            return false;
        },

        isInsidePopups(target: Node | null): boolean {
            if (!target) {
                return false;
            }

            for (const entry of entries) {
                const popup = entry.getPopup();

                if (popup && popup.contains(target)) {
                    return true;
                }
            }

            return false;
        },

        getActiveConeTrigger(): HTMLElement | null {
            const cone = activeCone.value;

            if (!cone) {
                return null;
            }

            for (const entry of entries) {
                if (entry.id === cone.id) {
                    return entry.getTrigger();
                }
            }

            return null;
        },

        closeAll(): void {
            if (onCloseAll) {
                onCloseAll();

                return;
            }

            for (const entry of entries) {
                entry.close();
            }
        }
    };

    onUnmounted(stopTracking);

    provide(FluxMenuFlyoutInjectionKey, context);

    return context;
}

export function useMenuFlyoutContext(options: UseMenuFlyoutProviderOptions): FluxMenuFlyoutInjection {
    const parent = inject(FluxMenuFlyoutInjectionKey, null);

    if (parent) {
        return parent;
    }

    return useMenuFlyoutProvider(options);
}

/**
 * Opens a submenu on hover. It stays open while the pointer moves toward the popup, or back to the opener
 * shortly after leaving the popup.
 */
export default function useMenuFlyout(options: UseMenuFlyoutOptions): UseMenuFlyoutReturn {
    const {triggerRef, popupRef, disabled} = options;
    const context = inject(FluxMenuFlyoutInjectionKey, null);

    const id = ++flyoutId;
    const isOpen = ref(false);
    const openSource = ref<'pointer' | 'keyboard'>('pointer');
    const cone = ref<FluxMenuFlyoutCone | null>(null);

    let lastInsidePopupTime = 0;

    const entry: FluxMenuFlyoutEntry = {
        id,
        getTrigger: () => elementOf(triggerRef.value),
        getPopup: () => elementOf(popupRef.value),
        isOpen,
        wasRecentlyInside: () => performance.now() - lastInsidePopupTime < RETURN_WINDOW,
        close: () => doClose()
    };

    function open(source: 'pointer' | 'keyboard'): void {
        if (disabled?.value) {
            return;
        }

        openSource.value = source;

        if (context && source === 'keyboard' && !context.keyboardStack.value.includes(id)) {
            context.keyboardStack.value = [...context.keyboardStack.value, id];
        }

        if (!isOpen.value) {
            isOpen.value = true;
            context?.closeOthers(entry);
        }

        if (source === 'keyboard') {
            nextTick(focusFirstItem);
        }
    }

    function doClose(): void {
        if (!isOpen.value) {
            return;
        }

        isOpen.value = false;
        cone.value = null;

        if (context) {
            if (context.activeCone.value?.id === id) {
                context.activeCone.value = null;
            }

            context.keyboardStack.value = context.keyboardStack.value.filter(value => value !== id);
        }
    }

    function clearCone(): void {
        cone.value = null;

        if (context && context.activeCone.value?.id === id) {
            context.activeCone.value = null;
        }
    }

    function buildCone(back: boolean, ax: number, ay: number, hx: number, hy: number, basis: { bx: number; by: number; cx: number; cy: number }): FluxMenuFlyoutCone {
        return {id, ax, ay, bx: basis.bx, by: basis.by, cx: basis.cx, cy: basis.cy, hx, hy, back};
    }

    function focusTrigger(): void {
        elementOf(triggerRef.value)?.focus();
    }

    function focusFirstItem(): void {
        const popup = elementOf(popupRef.value);

        if (!popup) {
            return;
        }

        const focusable = popup.querySelector<HTMLElement>('[tabindex="0"]') ?? getFocusableElements(popup)[0];

        focusable?.focus();
    }

    function onTriggerClick(evt: MouseEvent): void {
        evt.stopPropagation();

        // A detail of 0 means the click came from Enter or Space.
        if (evt.detail === 0) {
            open('keyboard');

            return;
        }

        if (context?.pointerType.value === 'touch') {
            if (isOpen.value) {
                doClose();
            } else {
                open('pointer');
            }

            return;
        }

        open('pointer');
    }

    function onTriggerKeydown(evt: KeyboardEvent): void {
        if (evt.key === 'ArrowRight') {
            evt.preventDefault();
            evt.stopPropagation();
            open('keyboard');
        }
    }

    function onPopupKeydown(evt: KeyboardEvent): void {
        if (evt.key === 'ArrowLeft' || evt.key === 'Escape') {
            evt.preventDefault();
            evt.stopPropagation();
            doClose();
            focusTrigger();
        }
    }

    if (context && !isSSR) {
        watch(context.pointer, () => {
            // Touch has no hover. A swipe or scroll must not open or close a submenu.
            if (context.pointerType.value === 'touch') {
                return;
            }

            const trigger = elementOf(triggerRef.value);

            if (!trigger) {
                return;
            }

            const {x, y, tx, ty, speed} = context.pointer.value;
            const now = performance.now();
            const t = trigger.getBoundingClientRect();
            const overTrigger = x >= t.left && x <= t.right && y >= t.top && y <= t.bottom;

            if (!isOpen.value) {
                // A deep popup can flip over an ancestor menu and cover a sibling opener. That opener is
                // under the pointer by its rect, but opening it would close the popup the pointer is in.
                const topElement = document.elementFromPoint(x, y);
                const occludedByOtherPopup = !!topElement && !trigger.contains(topElement) && context.isInsidePopups(topElement);

                if (overTrigger && !occludedByOtherPopup && !context.isAimingAtOpenSubmenu(trigger)) {
                    open('pointer');
                }

                return;
            }

            const popup = elementOf(popupRef.value);

            if (!popup) {
                return;
            }

            const r = popup.getBoundingClientRect();
            const overPopup = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
            const insidePopup = overPopup || context.hasOpenDescendant(entry);

            if (overTrigger || insidePopup) {
                // The opener alone does not count, because a vertical move through the column hovers it too.
                if (insidePopup) {
                    lastInsidePopupTime = now;
                }

                clearCone();

                return;
            }

            const forwardGeom = computeConeGeometry(t, r, speed);

            if (keepOpenByCone(x, y, tx, ty, forwardGeom)) {
                cone.value = buildCone(false, tx, ty, x, y, forwardGeom);
                context.activeCone.value = cone.value;

                return;
            }

            const returnCone = computeReturnCone(t, r, speed);

            if (now - lastInsidePopupTime < RETURN_WINDOW && pointInQuad(x, y, returnCone.ax, returnCone.ay, returnCone.bx, returnCone.by, returnCone.cx, returnCone.cy, returnCone.dx, returnCone.dy)) {
                cone.value = {id, ...returnCone, hx: x, hy: y, back: true};
                context.activeCone.value = cone.value;

                return;
            }

            doClose();
        });
    }

    onMounted(() => context?.register(entry));

    onUnmounted(() => {
        doClose();
        context?.unregister(entry);
    });

    return {
        context,
        cone,
        isOpen,
        closeAll: () => context?.closeAll(),
        focusTrigger,
        onPopupKeydown,
        onTriggerClick,
        onTriggerKeydown
    };
}

function elementOf(value: ComponentPublicInstance | HTMLElement | null | undefined): HTMLElement | null {
    if (!value) {
        return null;
    }

    if (value instanceof HTMLElement) {
        return value;
    }

    return (value.$el as HTMLElement | null) ?? null;
}

function pointInTriangle(px: number, py: number, ax: number, ay: number, bx: number, by: number, cx: number, cy: number): boolean {
    const d1 = sign(px, py, ax, ay, bx, by);
    const d2 = sign(px, py, bx, by, cx, cy);
    const d3 = sign(px, py, cx, cy, ax, ay);
    const hasNegative = d1 < 0 || d2 < 0 || d3 < 0;
    const hasPositive = d1 > 0 || d2 > 0 || d3 > 0;

    return !(hasNegative && hasPositive);
}

function sign(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
    return (px - bx) * (ay - by) - (ax - bx) * (py - by);
}

/**
 * Builds the base of the forward cone on the edge of `toRect` that faces `fromRect`. The base widens with the
 * pointer speed.
 */
function computeConeGeometry(fromRect: DOMRect, toRect: DOMRect, speed: number): FluxMenuFlyoutConeGeometry {
    const edgeX = toRect.left >= fromRect.right ? toRect.left : (toRect.right <= fromRect.left ? toRect.right : toRect.left);
    const buffer = CONE_EDGE_BUFFER + Math.min(speed * VELOCITY_BUFFER_SCALE, MAX_VELOCITY_BUFFER);

    return {
        edgeX,
        bx: edgeX,
        by: toRect.top - buffer,
        cx: edgeX,
        cy: toRect.bottom + buffer
    };
}

function keepOpenByCone(x: number, y: number, tx: number, ty: number, geom: FluxMenuFlyoutConeGeometry): boolean {
    return pointInTriangle(x, y, tx, ty, geom.bx, geom.by, geom.cx, geom.cy);
}

function isAimingForward(pointer: FluxMenuFlyoutPointer, t: DOMRect, r: DOMRect): boolean {
    return keepOpenByCone(pointer.x, pointer.y, pointer.tx, pointer.ty, computeConeGeometry(t, r, pointer.speed));
}

/**
 * Builds the return cone, a trapezoid from the far edge of the opener to the near edge of the popup. A
 * triangle would narrow to a point at the opener.
 */
function computeReturnCone(t: DOMRect, r: DOMRect, speed: number): { ax: number; ay: number; bx: number; by: number; cx: number; cy: number; dx: number; dy: number } {
    const opensRight = r.left >= t.right;
    const opensLeft = r.right <= t.left;
    const nearPopupX = opensRight ? r.left : (opensLeft ? r.right : r.left);
    const farOpenerX = opensRight ? t.left : (opensLeft ? t.right : t.left);
    const popupBuffer = CONE_EDGE_BUFFER + Math.min(speed * VELOCITY_BUFFER_SCALE, MAX_VELOCITY_BUFFER);

    return {
        ax: farOpenerX,
        ay: t.top - CONE_EDGE_BUFFER,
        bx: farOpenerX,
        by: t.bottom + CONE_EDGE_BUFFER,
        cx: nearPopupX,
        cy: r.bottom + popupBuffer,
        dx: nearPopupX,
        dy: r.top - popupBuffer
    };
}

function isAimingReturn(pointer: FluxMenuFlyoutPointer, t: DOMRect, r: DOMRect): boolean {
    const cone = computeReturnCone(t, r, pointer.speed);

    return pointInQuad(pointer.x, pointer.y, cone.ax, cone.ay, cone.bx, cone.by, cone.cx, cone.cy, cone.dx, cone.dy);
}

/**
 * Expects a convex quad with its corners in winding order.
 */
function pointInQuad(px: number, py: number, ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): boolean {
    return pointInTriangle(px, py, ax, ay, bx, by, cx, cy) || pointInTriangle(px, py, ax, ay, cx, cy, dx, dy);
}
