<template>
    <FluxButtonGroup
        :class="$style.formQuantitySelector"
        role="group"
        :aria-label="ariaLabel"
        :aria-disabled="disabled ? true : undefined">
        <FluxSecondaryButton
            :class="$style.formQuantitySelectorButton"
            :aria-label="translate('flux.decrease')"
            :disabled="disabled || modelValue <= min"
            icon-leading="minus"
            tabindex="-1"
            @click="decrement"/>

        <input
            ref="input"
            :class="$style.formQuantitySelectorInput"
            :id="id"
            :style="{
                width: `${width}px`
            }"
            :disabled="disabled"
            tabindex="0"
            type="number"
            :aria-describedby="describedBy"
            :aria-label="ariaLabel"
            :aria-labelledby="ariaLabel ? undefined : labelledBy"
            :max="max"
            :min="min"
            :step="step"
            :value="modelValue"
            @change="onChange"
            @input="onInput"/>

        <FluxSecondaryButton
            :class="$style.formQuantitySelectorButton"
            :aria-label="translate('flux.increase')"
            :disabled="disabled || modelValue >= max"
            icon-leading="plus"
            tabindex="-1"
            @click="increment"/>
    </FluxButtonGroup>
</template>

<script
    lang="ts"
    setup>
    import { unwrapElement } from '@basmilius/common';
    import { clamp, countDecimals } from '@basmilius/utils';
    import { onMounted, ref, toRef, unref, useTemplateRef, watch } from 'vue';
    import { useDisabled, useFormFieldInjection } from '~flux/components/composable';
    import { useTranslate } from '~flux/components/composable/private';
    import FluxButtonGroup from './FluxButtonGroup.vue';
    import FluxSecondaryButton from './FluxSecondaryButton.vue';
    import $style from '~flux/components/css/component/Form.module.scss';

    const modelValue = defineModel<number>({
        default: 0
    });

    const {
        disabled: componentDisabled,
        max = 100,
        min = 0,
        step = 1
    } = defineProps<{
        readonly ariaLabel?: string;
        readonly disabled?: boolean;
        readonly max?: number;
        readonly min?: number;
        readonly step?: number;
    }>();

    const inputRef = useTemplateRef('input');
    const width = ref(0);

    const disabled = useDisabled(toRef(() => componentDisabled));
    const {id, describedBy, labelledBy} = useFormFieldInjection();
    const translate = useTranslate();

    watch(modelValue, value => {
        if (typeof value !== 'number' || isNaN(value)) {
            modelValue.value = min;
            return;
        }

        const clamped = clamp(value, min, max);

        if (clamped !== value) {
            modelValue.value = clamped;
            return;
        }

        sizeToContent();
    }, {immediate: true});

    // The immediate watch runs before the input exists, so the first size is set here.
    onMounted(() => {
        sizeToContent();
    });

    function round(value: number): number {
        const decimals = countDecimals(step);

        return decimals > 0 ? Number(value.toFixed(decimals)) : value;
    }

    function snap(value: number): number {
        if (step <= 0) {
            return value;
        }

        return round(min + Math.round((value - min) / step) * step);
    }

    function decrement(): void {
        if (unref(disabled)) {
            return;
        }

        modelValue.value = clamp(round(unref(modelValue) - step), min, max);
    }

    function increment(): void {
        if (unref(disabled)) {
            return;
        }

        modelValue.value = clamp(round(unref(modelValue) + step), min, max);
    }

    function onInput(): void {
        sizeToContent();
    }

    function onChange(evt: Event): void {
        const value = (evt.target as HTMLInputElement).valueAsNumber;

        modelValue.value = Number.isNaN(value) ? min : clamp(snap(value), min, max);
    }

    function sizeToContent(): void {
        const input = unwrapElement<HTMLInputElement>(inputRef);

        if (!input || isNaN(input.valueAsNumber)) {
            return;
        }

        width.value = 0;

        requestAnimationFrame(() => {
            width.value = Math.max(51, input.scrollWidth + 30);
        });
    }
</script>
