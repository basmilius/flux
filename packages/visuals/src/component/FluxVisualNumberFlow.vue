<template>
    <span
        ref="label"
        :aria-label="accessibleValue"
        :class="$style.numberFlow">{{ initialText }}</span>
</template>

<script
    lang="ts"
    setup>
    import { prefersReducedMotion } from '@basmilius/utils';
    import { computed, onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue';
    import $style from '~flux/visuals/css/component/NumberFlow.module.scss';

    type NumberFlowEasingKeyword = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';
    type NumberFlowEasingFunction = (t: number) => number;
    type NumberFlowEasing = NumberFlowEasingKeyword | `cubic-bezier(${string})` | NumberFlowEasingFunction;

    const {
        value,
        animateOnMount = true,
        duration = 800,
        // The value of --swift-out-curve in packages/components/src/css/variables.scss.
        easing = 'cubic-bezier(0.55, 0, 0.1, 1)',
        format,
        locale
    } = defineProps<{
        readonly value: number;
        readonly animateOnMount?: boolean;
        readonly duration?: number;
        readonly easing?: NumberFlowEasing;
        readonly format?: Intl.NumberFormatOptions;
        readonly locale?: string;
    }>();

    const EASINGS: Record<NumberFlowEasingKeyword, NumberFlowEasingFunction> = {
        'linear': progress => progress,
        'ease-in': progress => progress * progress,
        'ease-out': progress => 1 - (1 - progress) * (1 - progress),
        'ease-in-out': progress => progress < .5 ? 2 * progress * progress : 1 - ((-2 * progress + 2) ** 2) / 2
    };

    const CUBIC_BEZIER_PATTERN = /^cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)$/;

    const swiftOutEasing = cubicBezier(0.55, 0, 0.1, 1);

    const labelRef = useTemplateRef('label');

    let frame = 0;
    let current = animateOnMount ? 0 : value;

    const easingFunction = computed<NumberFlowEasingFunction>(() => {
        if (typeof easing === 'function') {
            return easing;
        }

        const keyword = EASINGS[easing as NumberFlowEasingKeyword];

        if (keyword) {
            return keyword;
        }

        return parseCubicBezier(easing) ?? swiftOutEasing;
    });

    const formatter = computed(() => new Intl.NumberFormat(locale, format ?? {maximumFractionDigits: 0}));

    // Not reactive, because a reactive {{ value }} makes Vue overwrite the text that render() writes.
    const initialText = formatter.value.format(animateOnMount ? 0 : value);

    const accessibleValue = computed(() => formatter.value.format(value));

    watch(() => value, next => tween(current, next));
    watch(formatter, () => render(current));

    onMounted(() => {
        if (animateOnMount) {
            tween(0, value);
        } else {
            render(value);
        }
    });

    onBeforeUnmount(cancel);

    // The UnitBezier algorithm that browsers use. It solves x with Newton-Raphson and falls back to bisection.
    function cubicBezier(x1: number, y1: number, x2: number, y2: number): NumberFlowEasingFunction {
        const ax = 3 * x1 - 3 * x2 + 1;
        const bx = 3 * x2 - 6 * x1;
        const cx = 3 * x1;

        const ay = 3 * y1 - 3 * y2 + 1;
        const by = 3 * y2 - 6 * y1;
        const cy = 3 * y1;

        const sampleX = (t: number): number => ((ax * t + bx) * t + cx) * t;
        const sampleY = (t: number): number => ((ay * t + by) * t + cy) * t;
        const slopeX = (t: number): number => (3 * ax * t + 2 * bx) * t + cx;

        const solveX = (x: number): number => {
            let t = x;

            for (let i = 0; i < 8; ++i) {
                const error = sampleX(t) - x;

                if (Math.abs(error) < 1e-6) {
                    return t;
                }

                const slope = slopeX(t);

                if (Math.abs(slope) < 1e-6) {
                    break;
                }

                t -= error / slope;
            }

            let low = 0;
            let high = 1;
            t = x;

            for (let i = 0; i < 20; ++i) {
                const estimate = sampleX(t);

                if (Math.abs(estimate - x) < 1e-6) {
                    return t;
                }

                if (estimate < x) {
                    low = t;
                } else {
                    high = t;
                }

                t = (low + high) / 2;
            }

            return t;
        };

        return progress => {
            if (progress <= 0) {
                return 0;
            }

            if (progress >= 1) {
                return 1;
            }

            return sampleY(solveX(progress));
        };
    }

    function parseCubicBezier(input: string): NumberFlowEasingFunction | null {
        const match = CUBIC_BEZIER_PATTERN.exec(input.trim());

        if (!match) {
            return null;
        }

        return cubicBezier(Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4]));
    }

    function render(next: number): void {
        current = next;

        const element = labelRef.value;

        if (element) {
            element.textContent = formatter.value.format(next);
        }
    }

    function cancel(): void {
        if (frame) {
            cancelAnimationFrame(frame);
            frame = 0;
        }
    }

    function tween(from: number, to: number): void {
        cancel();

        if (from === to || duration <= 0 || prefersReducedMotion()) {
            render(to);

            return;
        }

        const ease = easingFunction.value;
        const delta = to - from;
        const startTime = performance.now();

        const step = (now: number): void => {
            const progress = Math.min(1, (now - startTime) / duration);
            render(from + delta * ease(progress));

            if (progress < 1) {
                frame = requestAnimationFrame(step);
            } else {
                frame = 0;
                render(to);
            }
        };

        frame = requestAnimationFrame(step);
    }
</script>
