<template>
    <FluxFormInputGroup>
        <FluxFormInput
            :="{ariaLabel, autoComplete, autoFocus, error, isCondensed, isLoading, isReadonly, isSecondary, name, placeholder}"
            :class="$style.formTimeInput"
            :disabled="disabled"
            :max="formatTime(maxParts) ?? undefined"
            :min="formatTime(minParts) ?? undefined"
            :model-value="formatTime(parts)"
            :step="step * 60"
            type="time"
            @blur="emit('blur')"
            @focus="emit('focus')"
            @update:model-value="onInput"/>

        <FluxFlyout
            ref="flyout"
            :label="translate('flux.selectTime')"
            :width="200"
            @open="onOpen">
            <template #opener="{open}">
                <FluxSecondaryButton
                    :class="$style.formDateInputButton"
                    :aria-label="translate('flux.selectTime')"
                    :disabled="disabled || isReadonly"
                    icon-leading="clock"
                    @click.prevent="open"/>
            </template>

            <div
                ref="picker"
                :class="$style.formTimePicker">
                <span
                    aria-hidden="true"
                    :class="$style.formTimePickerHeader">
                    {{ translate('flux.hours') }}
                </span>

                <span
                    aria-hidden="true"
                    :class="$style.formTimePickerHeader">
                    {{ translate('flux.minutes') }}
                </span>

                <FluxMenu
                    :aria-label="translate('flux.hours')"
                    :class="$style.formTimePickerColumn"
                    is-persistent>
                    <FluxMenuItem
                        v-for="hour of HOURS"
                        :key="hour"
                        :data-active="hour === parts?.hour ? true : undefined"
                        :disabled="!isHourAvailable(hour)"
                        :is-active="hour === parts?.hour"
                        :label="hourLabel(hour)"
                        type="button"
                        @click="setHour(hour)"/>
                </FluxMenu>

                <FluxMenu
                    :aria-label="translate('flux.minutes')"
                    :class="$style.formTimePickerColumn">
                    <FluxMenuItem
                        v-for="minute of minutes"
                        :key="minute"
                        :data-active="minute === parts?.minute ? true : undefined"
                        :disabled="!isMinuteAvailable(minute)"
                        :is-active="minute === parts?.minute"
                        :label="minuteLabel(minute)"
                        type="button"
                        @click="setMinute(minute)"/>
                </FluxMenu>
            </div>
        </FluxFlyout>
    </FluxFormInputGroup>
</template>

<script
    lang="ts"
    setup
    generic="T extends DateTime | string">
    import type { FluxAutoCompleteType, FluxFormInputBaseProps, FluxFormTimeValue } from '@flux-ui/types';
    import { DateTime } from 'luxon';
    import { computed, nextTick, toRef, unref, useTemplateRef, watch } from 'vue';
    import { useDisabled } from '~flux/components/composable';
    import { useTranslate } from '~flux/components/composable/private';
    import { applyTime, type FluxTimeParts, formatTime, isTimeWithin, parseTime } from '~flux/components/util';
    import FluxFlyout from '../FluxFlyout.vue';
    import FluxSecondaryButton from '../FluxSecondaryButton.vue';
    import FluxMenu from '../menu/FluxMenu.vue';
    import FluxMenuItem from '../menu/FluxMenuItem.vue';
    import FluxFormInput from './FluxFormInput.vue';
    import FluxFormInputGroup from './FluxFormInputGroup.vue';
    import $style from '~flux/components/css/component/Form.module.scss';

    const emit = defineEmits<{
        blur: [];
        focus: [];
    }>();

    // The model is hand-written, with the update listener as a prop. The library builds without
    // strictNullChecks, so a defineModel or emit typed T | null reaches the published types as
    // T, and a string model would not see the null that clearing the field sends. Props keep
    // the FluxFormTimeValue alias, which consumers resolve with null.
    const {
        disabled: componentDisabled,
        isDateTime,
        max,
        min,
        modelValue = null,
        'onUpdate:modelValue': onUpdateModelValue,
        step = 1
    } = defineProps<FluxFormInputBaseProps & {
        readonly ariaLabel?: string;
        readonly autoComplete?: FluxAutoCompleteType;
        readonly isDateTime?: boolean;
        readonly max?: DateTime | string;
        readonly min?: DateTime | string;
        readonly modelValue?: FluxFormTimeValue<T>;
        readonly 'onUpdate:modelValue'?: (value: FluxFormTimeValue<T>) => void;
        readonly step?: number;
    }>();

    const HOURS = Array.from({length: 24}, (_, hour) => hour);

    const flyoutRef = useTemplateRef('flyout');
    const pickerRef = useTemplateRef('picker');

    const disabled = useDisabled(toRef(() => componentDisabled));
    const translate = useTranslate();

    // The date of the last DateTime model, so a cleared DateTime model gets a DateTime again.
    let lastDate: DateTime | null = null;

    const parts = computed(() => parseTime(modelValue));
    const minParts = computed(() => parseTime(min));
    const maxParts = computed(() => parseTime(max));

    // Every minute is too long a list; the popup lists 5 minutes apart unless the step is coarser.
    const minutes = computed(() => {
        const interval = step >= 5 ? step : 5;

        return Array.from({length: Math.ceil(60 / interval)}, (_, index) => index * interval);
    });

    watch(() => modelValue, value => {
        if (DateTime.isDateTime(value) && value.isValid) {
            lastDate = value;
        }
    }, {immediate: true});

    function hourLabel(hour: number): string {
        return DateTime.fromObject({hour}).toLocaleString({hour: 'numeric'});
    }

    function minuteLabel(minute: number): string {
        return String(minute).padStart(2, '0');
    }

    function isHourAvailable(hour: number): boolean {
        return isTimeWithin({hour, minute: 59}, unref(minParts), null) && isTimeWithin({hour, minute: 0}, null, unref(maxParts));
    }

    function isMinuteAvailable(minute: number): boolean {
        return isTimeWithin({hour: unref(parts)?.hour ?? 0, minute}, unref(minParts), unref(maxParts));
    }

    function setHour(hour: number): void {
        setTime({hour, minute: unref(parts)?.minute ?? 0});
    }

    function setMinute(minute: number): void {
        setTime({hour: unref(parts)?.hour ?? 0, minute});
        unref(flyoutRef)?.close();
    }

    // A DateTime model keeps its own date. A cleared one gets the last date it had, or today
    // with is-date-time. Any other model gets an HH:mm string.
    function setTime(next: FluxTimeParts): void {
        const date = lastDate ?? (isDateTime ? DateTime.now().startOf('day') : null);

        onUpdateModelValue?.(applyTime(modelValue, next, date) as T);
    }

    function onInput(value: DateTime | object | string | number | null): void {
        if (value === null) {
            onUpdateModelValue?.(null);

            return;
        }

        const next = parseTime(DateTime.isDateTime(value) || typeof value === 'string' ? value : null);

        if (!next) {
            return;
        }

        setTime(next);
    }

    // Centers the selected hour and minute in their columns and focuses the hour. Each
    // column scrolls itself, since scrollIntoView would scroll the page along.
    async function onOpen(): Promise<void> {
        await nextTick();

        const items = unref(pickerRef)?.querySelectorAll<HTMLElement>('[data-active]') ?? [];

        items.forEach(item => {
            const column = item.parentElement;

            if (!column) {
                return;
            }

            column.scrollTop = item.offsetTop - (column.clientHeight - item.offsetHeight) / 2;
        });

        items[0]?.focus({preventScroll: true});
    }
</script>
