<template>
    <FluxFlex
        :class="$style.formDateTimeInput"
        :gap="15"
        :aria-disabled="disabled ? true : undefined">
        <FluxFormInputGroup>
            <FluxFormInput
                :="{ariaLabel, autoComplete, autoFocus, error, isCondensed, isLoading, isReadonly, isSecondary, name, placeholder}"
                :class="$style.formDateInput"
                :disabled="disabled"
                :model-value="localValue"
                type="date"
                @update:model-value="setDate"
                @show-picker="flyoutRef?.open()"/>

            <FluxFlyout
                ref="flyout"
                :label="translate('flux.selectDate')"
                :width="300">
                <template #opener="{open}">
                    <FluxSecondaryButton
                        :class="$style.formDateInputButton"
                        :aria-label="translate('flux.selectDate')"
                        :disabled="disabled || isReadonly"
                        icon-leading="calendar"
                        @click.prevent="open"/>
                </template>

                <FluxDatePicker
                    :max="max"
                    :min="min"
                    :model-value="localValue"
                    @update:model-value="setDate"/>
            </FluxFlyout>
        </FluxFormInputGroup>

        <FluxFormTimeInput
            :="{ariaLabel, error, isCondensed, isLoading, isReadonly, isSecondary, placeholder}"
            :disabled="disabled"
            :name="name ? `${name}-time` : undefined"
            :model-value="localValue"
            :step="isHourOnly ? 60 : 1"
            @update:model-value="setTime"/>
    </FluxFlex>
</template>

<script
    lang="ts"
    setup>
    import type { FluxAutoCompleteType, FluxFormInputBaseProps } from '@flux-ui/types';
    import { DateTime } from 'luxon';
    import { toRef, unref, useTemplateRef, watch } from 'vue';
    import { useDisabled } from '~flux/components/composable';
    import { useDateFlyout, useTranslate } from '~flux/components/composable/private';
    import { parseTime } from '~flux/components/util';
    import FluxDatePicker from '../FluxDatePicker.vue';
    import FluxFlex from '../FluxFlex.vue';
    import FluxFlyout from '../FluxFlyout.vue';
    import FluxSecondaryButton from '../FluxSecondaryButton.vue';
    import FluxFormInput from './FluxFormInput.vue';
    import FluxFormInputGroup from './FluxFormInputGroup.vue';
    import FluxFormTimeInput from './FluxFormTimeInput.vue';
    import $style from '~flux/components/css/component/Form.module.scss';

    const modelValue = defineModel<DateTime | null>({
        required: true
    });

    const {
        disabled: componentDisabled,
        isHourOnly
    } = defineProps<FluxFormInputBaseProps & {
        readonly ariaLabel?: string;
        readonly autoComplete?: FluxAutoCompleteType;
        readonly isHourOnly?: boolean;
        readonly max?: DateTime;
        readonly min?: DateTime;
    }>();

    const flyoutRef = useTemplateRef('flyout');
    const disabled = useDisabled(toRef(() => componentDisabled));
    const translate = useTranslate();

    const localValue = useDateFlyout(modelValue, flyoutRef, {
        compareKey: value => value?.toISO(),
        transformIn: value => isHourOnly ? value?.startOf('hour') ?? null : value
    });

    watch(() => isHourOnly, () => {
        if (!isHourOnly) {
            return;
        }

        localValue.value = unref(localValue)?.startOf('hour') ?? null;
    }, {immediate: true});

    function setDate(dateTime: DateTime | [DateTime, DateTime] | string | number | null): void {
        if (dateTime === null) {
            localValue.value = null;
            return;
        }

        if (!DateTime.isDateTime(dateTime)) {
            return;
        }

        const value: DateTime = (localValue.value ?? DateTime.now().startOf('day'));
        localValue.value = value.set({
            day: dateTime.day,
            month: dateTime.month,
            year: dateTime.year
        });
    }

    // A date and time without a time is not a value, so an emptied time falls back to the start of the day.
    function setTime(time: DateTime | string | null): void {
        if (time === null) {
            localValue.value = unref(localValue)?.startOf('day') ?? null;
            return;
        }

        const parts = parseTime(time);

        if (!parts) {
            return;
        }

        const value: DateTime = (localValue.value ?? DateTime.now().startOf('day'));
        localValue.value = value.set({
            hour: parts.hour,
            minute: isHourOnly ? 0 : parts.minute,
            second: 0
        });
    }
</script>
