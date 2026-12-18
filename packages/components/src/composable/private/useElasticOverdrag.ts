import { prefersReducedMotion } from '@basmilius/utils';
import type { FluxDirection } from '@flux-ui/types';
import { computed, ref } from 'vue';

export type ElasticResistanceOptions = {
    readonly deadZone?: number;
    readonly max?: number;
    readonly range?: number;
};

/**
 * Past `deadZone` the result approaches `max` without reaching it. It keeps the sign of `distance`, so one
 * call covers both bounds of an axis.
 */
export function elasticResistance(distance: number, options: ElasticResistanceOptions = {}): number {
    const {deadZone = 0, max = 8, range = 120} = options;

    const over = Math.max(0, Math.abs(distance) - deadZone);

    return Math.sign(distance) * max * (1 - Math.exp(-over / range));
}

type UseElasticOverdragOptions = {
    direction?(): FluxDirection;
    readonly deadZone?: number;
    readonly maxStretch?: number;
    readonly range?: number;
};

/**
 * Stretches an element while a drag is past its bounds. The consumer passes the main-axis coordinate and the
 * unscaled bounds to `update`, and calls `reset` on release.
 */
export function useElasticOverdrag(options: UseElasticOverdragOptions = {}) {
    const {
        direction,
        deadZone = 4,
        maxStretch = 8,
        range = 120
    } = options;

    const scale = ref(1);
    const transformOrigin = ref('0% 50%');

    const isVertical = () => direction?.() === 'vertical';
    const transform = computed(() => isVertical() ? `scaleY(${scale.value})` : `scaleX(${scale.value})`);

    let outside = false;
    let frame: number | null = null;

    function stop(): void {
        if (frame !== null) {
            cancelAnimationFrame(frame);
            frame = null;
        }
    }

    function springHome(): void {
        stop();

        const from = scale.value;

        if (from === 1) {
            return;
        }

        if (prefersReducedMotion()) {
            scale.value = 1;

            return;
        }

        const start = performance.now();

        function step(now: number): void {
            const progress = Math.min(1, (now - start) / 320);
            const eased = 1 - Math.pow(1 - progress, 3);

            scale.value = from + (1 - from) * eased;

            if (progress < 1) {
                frame = requestAnimationFrame(step);
            } else {
                scale.value = 1;
                frame = null;
            }
        }

        frame = requestAnimationFrame(step);
    }

    function update(coord: number, start: number, end: number): void {
        const vertical = isVertical();

        let past = 0;

        if (coord < start) {
            past = coord - start;
        } else if (coord > end) {
            past = coord - end;
        }

        if (past === 0) {
            if (outside) {
                outside = false;
                springHome();
            }

            return;
        }

        // The pointer can jump from one edge to the other without passing through the bounds.
        outside = true;

        if (past > 0) {
            transformOrigin.value = vertical ? '50% 0%' : '0% 50%';
        } else {
            transformOrigin.value = vertical ? '50% 100%' : '100% 50%';
        }

        stop();

        scale.value = 1 + elasticResistance(Math.abs(past), {deadZone, max: maxStretch, range}) / (end - start);
    }

    function reset(): void {
        outside = false;
        springHome();
    }

    function dispose(): void {
        stop();
    }

    return {scale, transform, transformOrigin, update, reset, dispose};
}
