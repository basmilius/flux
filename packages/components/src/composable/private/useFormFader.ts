import { unwrapElement } from '@basmilius/common';
import { clamp, countDecimals, roundStep } from '@basmilius/utils';
import type { FluxColor, FluxDirection } from '@flux-ui/types';
import { computed, type CSSProperties, onBeforeUnmount, onMounted, ref, type Ref, type ShallowRef, unref } from 'vue';
import { useElasticOverdrag } from './useElasticOverdrag';

/** Distance in px from the bar to the edge of the fill, and at least to the sides of the track. */
export const FADER_BAR_INSET = 8;

const DODGE_ZONE = 6;
const DISCRETE_LIMIT = 12;

export function faderFillEdgePx(percent: number, width: number): number {
    return clamp((percent / 100) * width, 0, width);
}

export function faderClampPark(centerPx: number, width: number): number {
    return clamp(centerPx, FADER_BAR_INSET, Math.max(FADER_BAR_INSET, width - FADER_BAR_INSET));
}

/**
 * Returns the CSS `left` of a bar. `offset` is the inset into the fill in px, negative for a right edge and
 * positive for a left edge.
 */
export function faderBarLeft(percent: number, offset: number): string {
    const sign = offset < 0 ? '-' : '+';

    return `clamp(${FADER_BAR_INSET}px, calc(${percent}% ${sign} ${Math.abs(offset)}px), calc(100% - ${FADER_BAR_INSET}px))`;
}

export function faderRoundToDecimals(value: number, digits: number): number {
    const factor = 10 ** digits;

    return Math.round(value * factor) / factor;
}

function easeOutCubic(value: number): number {
    return 1 - Math.pow(1 - value, 3);
}

export function createFaderAnimator(target: Ref<number>) {
    let frame: number | null = null;
    let from = 0;
    let to = 0;
    let start = 0;

    function step(now: number): void {
        const progress = Math.min(1, (now - start) / 150);

        target.value = from + (to - from) * easeOutCubic(progress);

        if (progress < 1) {
            frame = requestAnimationFrame(step);
        } else {
            target.value = to;
            frame = null;
        }
    }

    return {
        animate(value: number, immediate: boolean): void {
            if (frame !== null) {
                cancelAnimationFrame(frame);
                frame = null;
            }

            if (immediate) {
                target.value = value;

                return;
            }

            from = target.value;
            to = value;
            start = performance.now();
            frame = requestAnimationFrame(step);
        },
        stop(): void {
            if (frame !== null) {
                cancelAnimationFrame(frame);
                frame = null;
            }
        }
    };
}

export type FaderBarState = 'isDodge' | 'isGrabbed' | 'isFocus' | null;

export function faderBarStateClass(dodge: boolean, dragging: boolean, focus: boolean): FaderBarState {
    if (dodge) {
        return 'isDodge';
    }

    if (dragging) {
        return 'isGrabbed';
    }

    if (focus) {
        return 'isFocus';
    }

    return null;
}

type FaderElementRef = Readonly<ShallowRef<HTMLElement | null>>;

type UseFaderOptions = {
    readonly rootRef: FaderElementRef;
    readonly labelRef: FaderElementRef;
    readonly valueRef: FaderElementRef;
    min(): number;
    max(): number;
    step(): number;
    color(): FluxColor;
    direction(): FluxDirection;
};

export function useFormFader(options: UseFaderOptions) {
    const overdrag = useElasticOverdrag({direction: options.direction});

    const trackLength = ref(0);
    const labelStart = ref(0);
    const labelEnd = ref(0);
    const valueStart = ref(0);

    const span = computed(() => options.max() - options.min());
    const isRangeValid = computed(() => unref(span) > 0);
    const decimals = computed(() => countDecimals(options.step()));
    const pageStep = computed(() => Math.max(options.step(), unref(span) / 10));

    const isSnappy = computed(() => {
        if (!unref(isRangeValid) || options.step() <= 0) {
            return false;
        }

        const ratio = unref(span) / options.step();
        const fullSteps = Math.floor(ratio + 1e-9);

        return fullSteps + (ratio - fullSteps > 1e-9 ? 2 : 1) <= DISCRETE_LIMIT;
    });

    const colorVars = computed(() => ({
        '--fader-accent': `var(--${options.color()}-solid)`,
        '--fader-strong': `var(--${options.color()}-text)`
    }) as CSSProperties);

    function snap(value: number): number {
        const step = options.step();
        const min = options.min();

        // Steps count from `min`, like those of a native range input.
        const stepped = step > 0 ? min + roundStep(value - min, step) : value;

        return +Math.max(min, Math.min(options.max(), stepped)).toFixed(unref(decimals));
    }

    function isDodging(center: number): boolean {
        if (unref(trackLength) <= 0) {
            return false;
        }

        return (center > unref(labelStart) - DODGE_ZONE && center < unref(labelEnd) + DODGE_ZONE) || center > unref(valueStart) - DODGE_ZONE;
    }

    function measureZones(): void {
        const root = unwrapElement(options.rootRef);

        if (!root) {
            return;
        }

        const rootRect = root.getBoundingClientRect();
        const labelRect = unwrapElement(options.labelRef)?.getBoundingClientRect();
        const valueRect = unwrapElement(options.valueRef)?.getBoundingClientRect();

        if (options.direction() === 'vertical') {
            if (rootRect.height === 0) {
                return;
            }

            trackLength.value = rootRect.height;
            labelStart.value = labelRect ? labelRect.top - rootRect.top : 0;
            labelEnd.value = labelRect ? labelRect.bottom - rootRect.top : 0;
            valueStart.value = valueRect ? valueRect.top - rootRect.top : rootRect.height;

            return;
        }

        if (rootRect.width === 0) {
            return;
        }

        trackLength.value = rootRect.width;
        labelStart.value = labelRect ? labelRect.left - rootRect.left : 0;
        labelEnd.value = labelRect ? labelRect.right - rootRect.left : 0;
        valueStart.value = valueRect ? valueRect.left - rootRect.left : rootRect.width;
    }

    let observer: ResizeObserver | null = null;

    onMounted(() => {
        measureZones();

        const root = unwrapElement(options.rootRef);

        if (root && typeof ResizeObserver !== 'undefined') {
            observer = new ResizeObserver(() => measureZones());
            observer.observe(root);
        }
    });

    onBeforeUnmount(() => {
        observer?.disconnect();
        observer = null;
        overdrag.dispose();
    });

    return {
        overdrag,
        trackLength,
        span,
        isRangeValid,
        decimals,
        pageStep,
        isSnappy,
        colorVars,
        snap,
        isDodging,
        measureZones
    };
}
