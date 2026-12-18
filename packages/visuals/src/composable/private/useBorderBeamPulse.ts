import { prefersReducedMotion } from '@basmilius/utils';
import type { FluxVisualBorderBeamVariant } from '@flux-ui/types';
import { type Ref, unref, watchEffect } from 'vue';

type PulseOscillator = {
    readonly prop: string;
    readonly a: number;
    readonly b: number;
    readonly delay: number;
    readonly period: number;
    readonly unit: '' | 'px';
};

type PulseConfig = {
    readonly huePeriod: number | null;
    readonly oscillators: PulseOscillator[];
};

type PulseInstance = {
    readonly config: PulseConfig;
    readonly element: HTMLElement;
};

const FRAME_INTERVAL = 1000 / 30 - 2;
const TWO_PI = Math.PI * 2;

const instances = new Set<PulseInstance>();
let lastFrame = 0;
let rafId: number | null = null;

function pingPong(phase: number): number {
    return (1 - Math.cos(TWO_PI * phase)) / 2;
}

// One loop at about 30 fps for all instances. CSS keyframes run at the refresh rate of
// the display, so they repaint the gradients more often than this slow motion needs.
function frame(timestamp: number): void {
    rafId = requestAnimationFrame(frame);

    if (timestamp - lastFrame < FRAME_INTERVAL) {
        return;
    }

    lastFrame = timestamp;

    const seconds = timestamp / 1000;

    instances.forEach(({config, element}) => {
        for (const oscillator of config.oscillators) {
            const phase = (seconds - oscillator.delay) / oscillator.period;
            const value = oscillator.a + (oscillator.b - oscillator.a) * pingPong(phase);

            element.style.setProperty(oscillator.prop, oscillator.unit === 'px' ? `${value.toFixed(2)}px` : value.toFixed(4));
        }

        if (config.huePeriod !== null) {
            const value = ((seconds / config.huePeriod) % 1) * 360;

            element.style.setProperty('--beam-hue', `${value.toFixed(2)}deg`);
        }
    });
}

function registerPulseInstance(element: HTMLElement, config: PulseConfig): () => void {
    const instance: PulseInstance = {config, element};
    instances.add(instance);

    if (rafId === null) {
        lastFrame = 0;
        rafId = requestAnimationFrame(frame);
    }

    return () => {
        instances.delete(instance);

        if (instances.size === 0 && rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    };
}

// The custom properties and their ranges belong to the gradient sizes in BorderBeam.module.scss.
function createPulseConfig(variant: 'pulse-inner' | 'pulse-outside', isDark: boolean, duration: number, staticColors: boolean): PulseConfig {
    const durationScale = duration / 2300;
    const isInner = variant === 'pulse-inner';

    const size = isInner ? .28 : (isDark ? .28 : .36);
    const drift = isInner ? (isDark ? 33 : 40) : (isDark ? 14 : 19);
    const opacity = isInner ? (isDark ? .48 : .45) : (isDark ? .46 : 0);
    const height = isInner ? (isDark ? .34 : .22) : (isDark ? .16 : .58);
    const driftPeriod = (isInner ? (isDark ? 1.9 : 2.6) : (isDark ? 2.3 : 3.7)) * durationScale;
    const sizePeriod = (isInner ? (isDark ? 2.6 : 4.6) : (isDark ? 6.4 : 4.6)) * durationScale;
    const heightPeriod = (isInner ? (isDark ? 2.4 : 5.5) : (isDark ? 2.4 : 3.8)) * durationScale;
    const huePeriod = isInner ? 16 : 14;

    return {
        huePeriod: staticColors ? null : huePeriod,
        oscillators: [
            {prop: '--beam-bw1', a: 1 - size, b: 1 + size * 1.1, period: sizePeriod * .9, delay: 0, unit: ''},
            {prop: '--beam-bh1', a: 1 + size * .9, b: 1 - size * .85, period: sizePeriod * 1.26, delay: 0, unit: ''},
            {prop: '--beam-bx1', a: -drift, b: drift * .9, period: driftPeriod * 1.6, delay: 0, unit: 'px'},
            {prop: '--beam-by1', a: drift * .55, b: -drift * .7, period: driftPeriod * 1.6, delay: 0, unit: 'px'},
            {prop: '--beam-bw2', a: 1 + size, b: 1 - size * .85, period: sizePeriod * 1.1, delay: 0, unit: ''},
            {prop: '--beam-bh2', a: 1 - size * .8, b: 1 + size * 1.05, period: sizePeriod * .81, delay: 0, unit: ''},
            {prop: '--beam-bx2', a: drift * .8, b: -drift * .9, period: driftPeriod * 1.88, delay: 0, unit: 'px'},
            {prop: '--beam-by2', a: -drift, b: drift * .65, period: driftPeriod * 1.88, delay: 0, unit: 'px'},
            {prop: '--beam-bw3', a: 1 - size * .6, b: 1 + size * 1.15, period: sizePeriod * .98, delay: 0, unit: ''},
            {prop: '--beam-bh3', a: 1 + size * .75, b: 1 - size, period: sizePeriod * 1.4, delay: 0, unit: ''},
            {prop: '--beam-bx3', a: -drift * .6, b: drift, period: driftPeriod * 1.45, delay: 0, unit: 'px'},
            {prop: '--beam-by3', a: -drift * .85, b: drift * .45, period: driftPeriod * 1.45, delay: 0, unit: 'px'},
            {prop: '--beam-bgh', a: 1 - height, b: 1 + height, period: heightPeriod, delay: 0, unit: ''},
            {prop: '--beam-bop-tl', a: 1 - opacity, b: 1, period: driftPeriod, delay: 0, unit: ''},
            {prop: '--beam-bop-tr', a: 1 - opacity, b: 1, period: driftPeriod * 1.32, delay: driftPeriod * .28, unit: ''},
            {prop: '--beam-bop-bl', a: 1 - opacity, b: 1, period: driftPeriod * .84, delay: driftPeriod * .55, unit: ''},
            {prop: '--beam-bop-br', a: 1 - opacity, b: 1, period: driftPeriod * 1.58, delay: driftPeriod * .83, unit: ''}
        ]
    };
}

type UseBorderBeamPulseOptions = {
    readonly duration: Ref<number>;
    readonly elementRef: Ref<HTMLElement | null>;
    readonly enabled: Ref<boolean>;
    readonly staticColors: Ref<boolean>;
    readonly variant: Ref<FluxVisualBorderBeamVariant>;
};

export default function useBorderBeamPulse(options: UseBorderBeamPulseOptions): void {
    watchEffect(onCleanup => {
        const variant = unref(options.variant);

        if (variant !== 'pulse-inner' && variant !== 'pulse-outside') {
            return;
        }

        const element = unref(options.elementRef);

        if (!element || !unref(options.enabled)) {
            return;
        }

        if (prefersReducedMotion()) {
            return;
        }

        const isDark = getComputedStyle(element).getPropertyValue('--visual-is-dark').trim() === '1';
        const config = createPulseConfig(variant, isDark, unref(options.duration), unref(options.staticColors));

        onCleanup(registerPulseInstance(element, config));
    });
}
