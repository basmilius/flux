<template>
    <div
        ref="wrapper"
        :class="clsx(
            $style.borderBeam,
            VARIANT_CLASSES[variant],
            $style[colorVariant],
            isRunning && !isFading && $style.isActive,
            isFading && $style.isFading,
            isPaused && $style.isPaused,
            isStaticColor && $style.isStatic
        )"
        :style="style"
        @animationend="onAnimationEnd">
        <slot/>

        <div
            aria-hidden="true"
            :class="$style.bloom"/>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { useInView } from '@basmilius/common';
    import { clamp } from '@basmilius/utils';
    import type { FluxVisualBorderBeamVariant } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import { computed, ref, unref, useTemplateRef, watch } from 'vue';
    import { useBorderBeamPulse } from '~flux/visuals/composable/private';
    import $style from '~flux/visuals/css/component/BorderBeam.module.scss';

    const emit = defineEmits<{
        activate: [];
        deactivate: [];
    }>();

    const {
        brightness,
        colorVariant = 'colorful',
        duration,
        hasStaticColors = false,
        hueRange = 30,
        isActive = true,
        radius,
        saturation,
        strength = 1,
        variant = 'medium'
    } = defineProps<{
        readonly brightness?: number;
        readonly colorVariant?: 'colorful' | 'mono' | 'ocean' | 'sunset';
        readonly duration?: number;
        readonly hasStaticColors?: boolean;
        readonly hueRange?: number;
        readonly isActive?: boolean;
        readonly radius?: string | number;
        readonly saturation?: number;
        readonly strength?: number;
        readonly variant?: FluxVisualBorderBeamVariant;
    }>();

    defineSlots<{
        default(): any;
    }>();

    const VARIANT_CLASSES: Record<FluxVisualBorderBeamVariant, string> = {
        'small': $style.small,
        'medium': $style.medium,
        'line': $style.line,
        'pulse-inner': $style.pulseInner,
        'pulse-outside': $style.pulseOutside
    };

    const wrapperRef = useTemplateRef('wrapper');
    const isRunning = ref(isActive);
    const isFading = ref(false);
    const glowScale = ref<{ x: number; y: number; } | null>(null);

    const inView = useInView(wrapperRef, {initial: true, rootMargin: '256px'});

    const isPulse = computed(() => variant === 'pulse-inner' || variant === 'pulse-outside');
    const isStaticColor = computed(() => hasStaticColors || colorVariant === 'mono');
    const isPaused = computed(() => isRunning.value && !isFading.value && !inView.value);
    const resolvedDuration = computed(() => duration ?? (variant === 'line' ? 3100 : isPulse.value ? 2300 : 1960));

    const style = computed(() => ({
        '--beam-brightness': brightness,
        '--beam-duration': resolvedDuration.value,
        '--beam-glow-sx': glowScale.value?.x,
        '--beam-glow-sy': glowScale.value?.y,
        '--beam-hue-range': variant === 'line' ? Math.min(hueRange, 13) : hueRange,
        '--beam-radius': typeof radius === 'number' ? `${radius}px` : radius,
        '--beam-saturation': saturation,
        '--beam-strength': Math.max(0, Math.min(1, strength))
    }));

    useBorderBeamPulse({
        duration: resolvedDuration,
        elementRef: wrapperRef,
        enabled: computed(() => (isRunning.value || isFading.value) && inView.value),
        staticColors: isStaticColor,
        variant: computed(() => variant)
    });

    watch(() => isActive, value => {
        if (value) {
            // Also covers re-activating while the fade-out is still running: cancel the
            // fade, otherwise its animationend would turn the beam off for good.
            isFading.value = false;
            isRunning.value = true;
        } else if (isRunning.value && !isFading.value) {
            isFading.value = true;
        }
    });

    // The pulse-outside glow geometry is authored in fixed pixels for a reference
    // element of ~350x140; measure the wrapped element and scale the glow per-axis
    // so the halo fits any component it's applied to.
    watch([wrapperRef, () => variant], (_, __, onCleanup) => {
        glowScale.value = null;

        const wrapper = unref(wrapperRef);

        if (!wrapper || variant !== 'pulse-outside' || typeof ResizeObserver === 'undefined') {
            return;
        }

        const child = wrapper.firstElementChild;

        if (!child || !(child instanceof HTMLElement)) {
            return;
        }

        const measure = (): void => {
            const rect = child.getBoundingClientRect();

            if (!rect.width || !rect.height) {
                return;
            }

            const x = +clamp(rect.width / 350, .35, 4).toFixed(3);
            const y = +clamp(rect.height / 140, .35, 4).toFixed(3);

            if (glowScale.value?.x !== x || glowScale.value?.y !== y) {
                glowScale.value = {x, y};
            }
        };

        measure();

        const observer = new ResizeObserver(measure);
        observer.observe(child);

        onCleanup(() => observer.disconnect());
    }, {immediate: true});

    function onAnimationEnd(event: AnimationEvent): void {
        if (event.target !== event.currentTarget) {
            return;
        }

        if (isFading.value) {
            isRunning.value = false;
            isFading.value = false;
            emit('deactivate');
        } else if (isRunning.value) {
            emit('activate');
        }
    }
</script>
