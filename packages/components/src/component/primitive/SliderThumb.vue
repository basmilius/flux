<template>
    <button
        :class="clsx(
            $style.sliderThumb,
            disabled && $style.isDisabled,
            isDragging && $style.isDragging
        )"
        :style="style"
        role="slider"
        :aria-disabled="disabled ? true : undefined"
        :aria-label="ariaLabel"
        :aria-orientation="direction"
        :aria-valuemax="ariaValuemax"
        :aria-valuemin="ariaValuemin"
        :aria-valuenow="ariaValuenow"
        :tabindex="disabled ? -1 : 0"
        type="button"
        @keydown="onKeyDown"
        @pointerdown="onPointerDown"/>
</template>

<script
    lang="ts"
    setup>
    import type { FluxDirection } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import { computed, type CSSProperties, toRef, unref } from 'vue';
    import { useDisabled } from '~flux/components/composable';
    import $style from '~flux/components/css/component/primitive/Slider.module.scss';

    const emit = defineEmits<{
        decrement: [];
        grab: [PointerEvent];
        increment: [];
    }>();

    const {
        direction = 'horizontal',
        disabled: componentDisabled,
        position
    } = defineProps<{
        readonly ariaLabel?: string;
        readonly ariaValuemax?: number;
        readonly ariaValuemin?: number;
        readonly ariaValuenow?: number;
        readonly direction?: FluxDirection;
        readonly disabled?: boolean;
        readonly isDragging?: boolean;
        readonly position: number;
    }>();

    const disabled = useDisabled(toRef(() => componentDisabled));

    const style = computed<CSSProperties>(() => direction === 'vertical'
        ? {bottom: `${position * 100}%`}
        : {left: `${position * 100}%`});

    function onPointerDown(evt: PointerEvent): void {
        if (evt.button === 0) {
            emit('grab', evt);
        }
    }

    function onKeyDown(evt: KeyboardEvent): void {
        if (unref(disabled)) {
            return;
        }

        switch (evt.key) {
            case 'ArrowDown':
            case 'ArrowLeft':
                emit('decrement');
                break;

            case 'ArrowUp':
            case 'ArrowRight':
                emit('increment');
                break;

            default:
                return;
        }

        evt.preventDefault();
    }
</script>
