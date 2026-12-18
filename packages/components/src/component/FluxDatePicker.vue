<template>
    <div
        ref="root"
        :class="$style.datePicker">
        <div :class="$style.datePickerHeader">
            <FluxFadeTransition>
                <FluxSecondaryButton
                    v-if="viewMode === 'date'"
                    :disabled="!isWithinBoundary(viewDatePrevious, 'month')"
                    icon-leading="angle-left"
                    :aria-label="translate('flux.previousMonth')"
                    @click="previousMonth"/>
            </FluxFadeTransition>

            <div
                :class="$style.datePickerHeaderView"
                :id="id"
                aria-live="polite"
                role="presentation">
                <button
                    :class="$style.datePickerHeaderViewButton"
                    type="button"
                    @click="setView('month')">
                    {{ viewMonth }}
                </button>

                <button
                    :class="$style.datePickerHeaderViewButton"
                    type="button"
                    @click="setView('year')">
                    {{ viewYear }}
                </button>
            </div>

            <FluxFadeTransition>
                <FluxSecondaryButton
                    v-if="viewMode === 'date'"
                    :disabled="!isWithinBoundary(viewDateNext, 'month')"
                    icon-leading="angle-right"
                    :aria-label="translate('flux.nextMonth')"
                    @click="nextMonth"/>
            </FluxFadeTransition>
        </div>

        <FluxVerticalWindowTransition :is-back="viewMode === 'date'">
            <div
                v-if="viewMode === 'date'"
                key="date"
                :class="$style.datePickerDates"
                role="group"
                :aria-labelledby="id">
                <FluxWindowTransition :is-back="isTransitioningToPast">
                    <div
                        :key="`${viewDate.year}-${viewDate.month}`"
                        :class="$style.datePickerDatesGrid">
                        <template
                            v-for="day of days"
                            :key="day">
                            <span :class="$style.datePickerDay">{{ day }}</span>
                        </template>

                        <template
                            v-for="date of dates"
                            :key="date.toISODate() ?? undefined">
                            <button
                                :ref="element => onDateRef(element, date)"
                                :class="clsx(
                                    $style.datePickerDate,
                                    isDisabled(date) && $style.isDisabled,
                                    isWithinRange(date, 'end') && $style.isRangeEnd,
                                    isWithinRange(date) && $style.isRangeEntry,
                                    isWithinRange(date, 'start') && $style.isRangeStart,
                                    isWithinSelection(date, 'end') && $style.isSelectionEnd,
                                    isWithinSelection(date) && $style.isSelectionEntry,
                                    isWithinSelection(date, 'start') && $style.isSelectionStart,
                                    isSelected(date) && $style.isSelected
                                )"
                                :disabled="isDisabled(date)"
                                :tabindex="date.hasSame(focusedDate, 'day') ? 0 : -1"
                                type="button"
                                :aria-label="date.toLocaleString(DateTime.DATE_HUGE)"
                                :aria-pressed="isSelected(date) || isWithinRange(date)"
                                @blur="onDateMouseOut"
                                @click="setDate(date)"
                                @focus="onDateMouseOver(date)"
                                @keydown="onDateKeyDown($event, date)"
                                @pointerenter="onDateMouseOver(date)"
                                @pointerleave="onDateMouseOut">
                                {{ date.toLocaleString({day: 'numeric'}) }}
                            </button>
                        </template>
                    </div>
                </FluxWindowTransition>
            </div>

            <div
                v-else-if="viewMode === 'month'"
                key="month"
                :class="$style.datePickerMonths">
                <template
                    v-for="month of months"
                    :key="month.label">
                    <FluxSecondaryButton
                        :disabled="!isWithinBoundary(month.date, 'month')"
                        :label="month.label"
                        :tabindex="month.date.month === focusedMonth ? 0 : -1"
                        :data-month="month.date.month"
                        @click="setViewMonth(month.date)"
                        @keydown="onMonthKeyDown($event, month.date.month)"/>
                </template>
            </div>

            <div
                v-else-if="viewMode === 'year'"
                key="year"
                :class="$style.datePickerYears">
                <FluxSecondaryButton
                    icon-leading="angle-left"
                    :aria-label="translate('flux.previousYears')"
                    @click="previousYears"
                    style="width: 100%"/>

                <template
                    v-for="year of years"
                    :key="year">
                    <FluxSecondaryButton
                        :label="year.toString()"
                        :tabindex="year === tabbableYear ? 0 : -1"
                        :data-year="year"
                        @click="setViewYear(year)"
                        @keydown="onYearKeyDown($event, year)"/>
                </template>

                <FluxSecondaryButton
                    icon-leading="angle-right"
                    :aria-label="translate('flux.nextYears')"
                    @click="nextYears"
                    style="width: 100%"/>
            </div>
        </FluxVerticalWindowTransition>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { clamp } from '@basmilius/utils';
    import { useCalendar, useCalendarMonthSwitcher, useCalendarYearSwitcher } from '@flux-ui/internals';
    import { clsx } from 'clsx';
    import { DateTime } from 'luxon';
    import { computed, nextTick, ref, unref, useId, useTemplateRef, watch } from 'vue';
    import { useTranslate } from '~flux/components/composable/private';
    import { FluxFadeTransition, FluxVerticalWindowTransition, FluxWindowTransition } from '~flux/components/transition';
    import FluxSecondaryButton from './FluxSecondaryButton.vue';
    import $style from '~flux/components/css/component/DatePicker.module.scss';

    const modelValue = defineModel<DateTime | [DateTime, DateTime] | null>({
        required: true
    });

    const {
        max,
        min,
        rangeMode
    } = defineProps<{
        readonly max?: DateTime;
        readonly min?: DateTime;
        readonly rangeMode?: 'range' | 'week' | 'month';
    }>();

    const GRID_COLUMNS = 3;

    const rootRef = useTemplateRef('root');

    const focusedDate = ref(getInitialDate());
    const focusedMonth = ref(1);
    const focusedYear = ref(0);
    const selection = ref<[DateTime | null, DateTime | null]>([null, null]);
    const viewMode = ref<'date' | 'month' | 'year'>('date');

    // Set before a keyboard move, so the date button takes focus once it renders. With
    // a month change that only happens after the grid transition has finished.
    let isDateFocusPending = false;

    const id = useId();
    const translate = useTranslate();

    const {
        isTransitioningToPast,
        viewDate,
        viewDateNext,
        viewDatePrevious,
        viewMonth,
        viewYear,
        dates,
        days,
        setViewDate,
        nextMonth,
        previousMonth
    } = useCalendar(getInitialDate());

    const {
        months
    } = useCalendarMonthSwitcher(viewDate, 'short');

    const {
        years,
        next: nextYears,
        previous: previousYears
    } = useCalendarYearSwitcher(viewDate);

    const maxDate = computed(() => (max ?? DateTime.now().endOf('year').plus({year: 100})).startOf('day'));
    const minDate = computed(() => (min ?? DateTime.now().startOf('year').minus({year: 100})).startOf('day'));
    const tabbableYear = computed(() => unref(years).includes(unref(focusedYear)) ? unref(focusedYear) : unref(years)[0]);
    const normalizedSelection = computed(() => {
        const [start, end] = unref(selection);

        if (!start || !end) {
            return [start, end];
        }

        if (start > end) {
            return [end, start];
        } else {
            return [start, end];
        }
    });

    watch(modelValue, () => {
        focusedDate.value = getInitialDate();
        setViewDate(getInitialDate());
    });

    watch(viewDate, view => {
        const focused = unref(focusedDate);

        if (focused.hasSame(view, 'month')) {
            return;
        }

        focusedDate.value = clampDate(view.set({day: Math.min(focused.day, view.endOf('month').day)}).startOf('day'));
    });

    function getInitialDate(): DateTime {
        const value = unref(modelValue);
        let date: DateTime;

        if (!value) {
            date = DateTime.now();
        } else if (Array.isArray(value)) {
            date = value[1];
        } else {
            date = value;
        }

        return date.startOf('day');
    }

    function isDisabled(date: DateTime): boolean {
        if (unref(viewDate).month !== date.month) {
            return true;
        }

        return !isWithinBoundary(date);
    }

    function isSelected(date: DateTime): boolean {
        if (rangeMode) {
            return false;
        }

        const value = unref(modelValue);

        if (!value || Array.isArray(value)) {
            return false;
        }

        return value.hasSame(date, 'day');
    }

    function isWithinBoundary(date: DateTime, unit?: 'month'): boolean {
        if (unit === 'month') {
            return unref(maxDate).endOf('month') >= date && unref(minDate).startOf('month') <= date;
        }

        return unref(maxDate) >= date && unref(minDate) <= date;
    }

    function isWithinRange(date: DateTime, edge?: 'start' | 'end'): boolean {
        if (!rangeMode) {
            return false;
        }

        const value = unref(modelValue);

        if (!value || !Array.isArray(value)) {
            return false;
        }

        if (edge) {
            const index = edge === 'start' ? 0 : 1;

            return value[index].hasSame(date, 'day');
        }

        return date >= value[0].startOf('day') && date <= value[1].startOf('day');
    }

    function isWithinSelection(date: DateTime, edge?: 'start' | 'end'): boolean {
        const [selectionStart, selectionEnd] = unref(normalizedSelection);

        if (!selectionStart || !selectionEnd) {
            return false;
        }

        if (edge) {
            return (edge === 'start' ? selectionStart : selectionEnd)?.hasSame(date, 'day');
        }

        return date >= selectionStart && date <= selectionEnd;
    }

    function clampDate(date: DateTime): DateTime {
        return DateTime.min(DateTime.max(date, unref(minDate)), unref(maxDate));
    }

    function clampRange(start: DateTime, end: DateTime): [DateTime, DateTime] {
        return [
            DateTime.max(start.startOf('day'), unref(minDate)),
            DateTime.min(end.endOf('day'), unref(maxDate).endOf('day'))
        ];
    }

    function focusDate(date: DateTime): void {
        focusedDate.value = date;
        isDateFocusPending = true;

        if (!date.hasSame(unref(viewDate), 'month')) {
            setViewDate(date);
        }
    }

    async function focusGridButton(attribute: 'data-month' | 'data-year', value: number): Promise<void> {
        await nextTick();

        unref(rootRef)?.querySelector<HTMLElement>(`[${attribute}="${value}"]`)?.focus();
    }

    function getGridTarget(key: string, current: number, first: number, last: number): number | null {
        switch (key) {
            case 'ArrowLeft':
                return current - 1;

            case 'ArrowRight':
                return current + 1;

            case 'ArrowUp':
                return current - GRID_COLUMNS;

            case 'ArrowDown':
                return current + GRID_COLUMNS;

            case 'Home':
                return first;

            case 'End':
                return last;

            default:
                return null;
        }
    }

    function setDate(date: DateTime): void {
        if (isDisabled(date)) {
            return;
        }

        switch (rangeMode) {
            case 'range':
                const [start] = unref(selection);

                if (!start) {
                    selection.value = [date, date];
                } else {
                    if (date >= start) {
                        modelValue.value = clampRange(start, date);
                    } else {
                        modelValue.value = clampRange(date, start);
                    }

                    selection.value = [null, null];
                }
                break;

            case 'month':
                modelValue.value = clampRange(date.startOf('month'), date.endOf('month'));
                break;

            case 'week':
                modelValue.value = clampRange(date.startOf('week'), date.endOf('week'));
                break;

            default:
                modelValue.value = date;
                break;
        }
    }

    function setView(view: 'date' | 'month' | 'year'): void {
        viewMode.value = unref(viewMode) === view ? 'date' : view;
        focusedMonth.value = unref(viewDate).month;
        focusedYear.value = unref(viewDate).year;
    }

    function setViewMonth(month: DateTime): void {
        isDateFocusPending = true;
        setView('date');
        setViewDate(month);
    }

    function setViewYear(year: number): void {
        isDateFocusPending = true;
        setView('date');
        setViewDate(unref(viewDate).set({year}));
    }

    function onDateKeyDown(evt: KeyboardEvent, date: DateTime): void {
        let target: DateTime;

        switch (evt.key) {
            case 'ArrowLeft':
                target = date.minus({day: 1});
                break;

            case 'ArrowRight':
                target = date.plus({day: 1});
                break;

            case 'ArrowUp':
                target = date.minus({week: 1});
                break;

            case 'ArrowDown':
                target = date.plus({week: 1});
                break;

            case 'Home':
                target = date.startOf('week');
                break;

            case 'End':
                target = date.endOf('week').startOf('day');
                break;

            case 'PageUp':
                target = date.minus(evt.shiftKey ? {year: 1} : {month: 1});
                break;

            case 'PageDown':
                target = date.plus(evt.shiftKey ? {year: 1} : {month: 1});
                break;

            default:
                return;
        }

        evt.preventDefault();
        focusDate(clampDate(target));
    }

    function onDateRef(element: unknown, date: DateTime): void {
        if (!isDateFocusPending || !(element instanceof HTMLElement) || !date.hasSame(unref(focusedDate), 'day') || isDisabled(date)) {
            return;
        }

        isDateFocusPending = false;
        element.focus();
    }

    function onMonthKeyDown(evt: KeyboardEvent, month: number): void {
        const target = getGridTarget(evt.key, month, 1, 12);

        if (target === null) {
            return;
        }

        evt.preventDefault();

        const clamped = clamp(target, 1, 12);

        if (!isWithinBoundary(unref(viewDate).set({month: clamped}), 'month')) {
            return;
        }

        focusedMonth.value = clamped;
        focusGridButton('data-month', clamped);
    }

    function onYearKeyDown(evt: KeyboardEvent, year: number): void {
        const visibleYears = unref(years);
        let target: number | null;

        switch (evt.key) {
            case 'PageUp':
                target = year - visibleYears.length;
                break;

            case 'PageDown':
                target = year + visibleYears.length;
                break;

            default:
                target = getGridTarget(evt.key, year, visibleYears[0], visibleYears[visibleYears.length - 1]);
                break;
        }

        if (target === null) {
            return;
        }

        evt.preventDefault();

        if (target < visibleYears[0]) {
            previousYears();
        } else if (target > visibleYears[visibleYears.length - 1]) {
            nextYears();
        }

        focusedYear.value = target;
        focusGridButton('data-year', target);
    }

    function onDateMouseOver(date: DateTime): void {
        if (!rangeMode) {
            return;
        }

        switch (rangeMode) {
            case 'range':
                selection.value = [selection.value[0], date];
                break;

            case 'month':
                selection.value = [date.startOf('month'), date.endOf('month')];
                break;

            case 'week':
                selection.value = [date.startOf('week'), date.endOf('week')];
                break;
        }
    }

    function onDateMouseOut(): void {
        if (!rangeMode || rangeMode === 'range') {
            return;
        }

        selection.value = [null, null];
    }
</script>
