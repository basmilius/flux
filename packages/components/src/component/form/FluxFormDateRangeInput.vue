<template>
    <FluxFlyout
        ref="flyout"
        :label="translate('flux.selectDateRange')"
        :width="300">
        <template #opener="{open}">
            <FluxFormInputGroup
                :aria-disabled="disabled ? true : undefined"
                :aria-readonly="isReadonly ? true : undefined"
                :aria-invalid="error || isInvalid ? true : undefined">
                <div
                    :class="clsx(
                        $style.formDateRangeInput,
                        disabled && $style.isDisabled,
                        isCondensed && $style.isCondensed,
                        isSecondary && $style.isSecondary,
                        (error || isInvalid) && $style.isInvalid
                    )"
                    role="presentation">
                    <span v-if="label">{{ label }}</span>
                    <span
                        v-else-if="placeholder"
                        :class="$style.formSelectPlaceholder">
                        {{ placeholder }}
                    </span>
                </div>

                <FluxSecondaryButton
                    :aria-describedby="describedBy"
                    :aria-label="translate('flux.selectDateRange')"
                    :aria-labelledby="labelledBy"
                    :disabled="disabled || isReadonly"
                    icon-leading="calendar"
                    @click.prevent="open"/>
            </FluxFormInputGroup>
        </template>

        <FluxDatePicker
            v-model="localValue"
            :max="max"
            :min="min"
            :range-mode="rangeMode"/>
    </FluxFlyout>
</template>

<script
    lang="ts"
    setup>
    import type { FluxFormInputBaseProps } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import type { DateTime } from 'luxon';
    import { computed, toRef, unref, useTemplateRef } from 'vue';
    import { useDisabled, useFormFieldInjection } from '~flux/components/composable';
    import { useDateFlyout, useTranslate } from '~flux/components/composable/private';
    import { createLabelForDateRange } from '~flux/components/util';
    import FluxDatePicker from '../FluxDatePicker.vue';
    import FluxFlyout from '../FluxFlyout.vue';
    import FluxSecondaryButton from '../FluxSecondaryButton.vue';
    import FluxFormInputGroup from './FluxFormInputGroup.vue';
    import $style from '~flux/components/css/component/Form.module.scss';

    const modelValue = defineModel<[DateTime, DateTime] | null>({
        required: true
    });

    const {
        disabled: componentDisabled,
        rangeMode = 'range'
    } = defineProps<Omit<FluxFormInputBaseProps, 'autoFocus' | 'isLoading' | 'name'> & {
        readonly max?: DateTime;
        readonly min?: DateTime;
        readonly rangeMode?: 'range' | 'week' | 'month';
    }>();

    const flyoutRef = useTemplateRef('flyout');

    const disabled = useDisabled(toRef(() => componentDisabled));
    const {describedBy, isInvalid, labelledBy} = useFormFieldInjection({isLabelable: false});
    const translate = useTranslate();
    const localValue = useDateFlyout(modelValue, flyoutRef);

    const label = computed(() => {
        const value = unref(localValue);

        if (!value) {
            return '';
        }

        const [start, end] = value;

        return createLabelForDateRange(start, end);
    });
</script>
