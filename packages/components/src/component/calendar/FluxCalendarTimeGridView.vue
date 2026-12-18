<template>
    <div
        :class="$style.timeGrid"
        :style="cssVars">
        <FluxWindowTransition :is-back="isTransitioningToPast">
            <div
                :key="viewKey"
                :class="$style.timeGridInner">
                <div :class="$style.timeGridHeader">
                    <div :class="$style.timeGridHeaderGutter"/>
                    <div :class="$style.timeGridHeaderDays">
                        <template
                            v-for="date of viewDates"
                            :key="date.toISODate() ?? undefined">
                            <div :class="clsx($style.timeGridHeaderDay, isToday(date) && $style.isToday)">
                                {{ formatDayHeader(date) }}
                            </div>
                        </template>
                    </div>
                </div>

                <div :class="$style.timeGridAllDay">
                    <div :class="$style.timeGridAllDayLabel">
                        {{ translate('flux.allDay') }}
                    </div>
                    <div :class="$style.timeGridAllDayDays">
                        <template
                            v-for="date of viewDates"
                            :key="date.toISODate() ?? undefined">
                            <div
                                :class="clsx(
                                    $style.timeGridAllDayCell,
                                    isDraggable && dropTargetAllDay === date.toSQLDate() && $style.isDropTarget
                                )"
                                @dragover="isDraggable ? onAllDayDragOver(date, $event) : undefined"
                                @dragleave="isDraggable ? onAllDayDragLeave(date) : undefined"
                                @drop="isDraggable ? onAllDayDrop(date, $event) : undefined">
                                <FluxCalendarItemDisplay
                                    v-for="item of getAllDayItems(date)"
                                    :key="item.id"
                                    :data="item"/>
                            </div>
                        </template>
                    </div>
                </div>

                <div :class="$style.timeGridBody">
                    <div :class="$style.timeGridHours">
                        <template
                            v-for="hour of hours"
                            :key="hour">
                            <div
                                :class="$style.timeGridHourLabel"
                                :style="{height: `${pixelsPerMinute * 60}px`}">
                                <span :class="$style.timeGridHourLabelText">{{ hourLabels.get(hour) }}</span>
                            </div>
                        </template>
                    </div>

                    <div :class="$style.timeGridDays">
                        <template
                            v-for="date of viewDates"
                            :key="date.toISODate() ?? undefined">
                            <div
                                :class="clsx(
                                    $style.timeGridDay,
                                    isDraggable && dropTargetDay === date.toSQLDate() && $style.isDropTarget
                                )"
                                :style="{height: `${totalHeight}px`}"
                                @dragover="isDraggable ? onColumnDragOver(date, $event) : undefined"
                                @dragleave="isDraggable ? onColumnDragLeave(date) : undefined"
                                @drop="isDraggable ? onColumnDrop(date, $event) : undefined">
                                <template
                                    v-for="positioned of getTimedItems(date)"
                                    :key="positioned.id">
                                    <div
                                        :class="clsx(
                                            $style.timeGridDayItem,
                                            positioned.clippedTop && $style.isClippedTop,
                                            positioned.clippedBottom && $style.isClippedBottom,
                                            resizeState && resizeState.id === positioned.id && $style.isResizing
                                        )"
                                        :style="{
                                            top: `${positioned.top}px`,
                                            height: `${positioned.height}px`,
                                            left: `${positioned.left}%`,
                                            width: `${positioned.width}%`
                                        }">
                                        <div :class="$style.timeGridDayItemBody">
                                            <FluxCalendarItemDisplay :data="positioned.data"/>

                                            <template v-if="isDraggable && !hasActiveDrag">
                                                <div
                                                    :class="clsx($style.timeGridDayItemHandle, $style.isTop)"
                                                    @mousedown="(evt) => onResizeStart(positioned, 'top', evt)"/>
                                                <div
                                                    :class="clsx($style.timeGridDayItemHandle, $style.isBottom)"
                                                    @mousedown="(evt) => onResizeStart(positioned, 'bottom', evt)"/>
                                            </template>
                                        </div>
                                    </div>
                                </template>

                                <div
                                    v-if="dropTargetDay === date.toSQLDate() && dropTargetMinutes !== null"
                                    :class="$style.timeGridDropIndicator"
                                    :style="{top: `${(dropTargetMinutes - hourRange[0] * 60) * pixelsPerMinute}px`}"/>
                            </div>
                        </template>
                    </div>
                </div>
            </div>
        </FluxWindowTransition>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { clsx } from 'clsx';
    import { DateTime } from 'luxon';
    import { computed, onBeforeUnmount, ref, unref } from 'vue';
    import { useTranslate } from '~flux/components/composable/private';
    import type { FluxCalendarItemData } from '~flux/components/data';
    import { FluxWindowTransition } from '~flux/components/transition';
    import FluxCalendarItemDisplay from './FluxCalendarItemDisplay.vue';
    import $style from '~flux/components/css/component/Calendar.module.scss';

    type Positioned = {
        readonly id: string | number;
        readonly data: FluxCalendarItemData;
        readonly date: DateTime;
        readonly duration: number;
        readonly top: number;
        readonly height: number;
        readonly left: number;
        readonly width: number;
        readonly clippedTop: boolean;
        readonly clippedBottom: boolean;
    };

    type ResizeState = {
        readonly id: string | number;
        readonly edge: 'top' | 'bottom';
        readonly originalDate: DateTime;
        readonly originalDuration: number;
        readonly startY: number;
    };

    const emit = defineEmits<{
        timeGridDrop: [DateTime];
        allDayDrop: [DateTime];
        resize: [{ id: string | number; fromDate: DateTime; toDate: DateTime; fromDuration: number; toDuration: number }];
    }>();

    const {
        viewDates,
        items,
        hasActiveDrag,
        hourRange,
        pixelsPerMinute,
        snapMinutes,
        dayCount
    } = defineProps<{
        readonly viewDates: DateTime[];
        readonly isTransitioningToPast: boolean;
        readonly isDraggable: boolean;
        readonly items: FluxCalendarItemData[];
        readonly hasActiveDrag: boolean;
        readonly hourRange: readonly [number, number];
        readonly pixelsPerMinute: number;
        readonly snapMinutes: number;
        readonly dayCount: 1 | 2 | 7;
    }>();

    const dropTargetDay = ref<string | null>(null);
    const dropTargetMinutes = ref<number | null>(null);
    const dropTargetAllDay = ref<string | null>(null);

    const resizeState = ref<ResizeState | null>(null);
    const resizePreview = ref<{ id: string | number; date: DateTime; duration: number } | null>(null);

    let cachedDropTarget: HTMLElement | null = null;
    let cachedDropRect: DOMRect | null = null;
    let scrollListenerElement: HTMLElement | null = null;

    const translate = useTranslate();

    const hours = computed<number[]>(() => {
        const [from, to] = hourRange;
        const out: number[] = [];

        for (let hour = from; hour < to; ++hour) {
            out.push(hour);
        }

        return out;
    });

    const totalHeight = computed<number>(() =>
        (hourRange[1] - hourRange[0]) * 60 * pixelsPerMinute
    );

    const cssVars = computed(() => ({
        '--hour-height': `${pixelsPerMinute * 60}px`
    } as Record<string, string>));

    const viewKey = computed<string>(() => `${dayCount}-${viewDates[0].toISODate() ?? ''}`);

    const timedItemsByDay = computed(() => {
        const map = new Map<string | null, Positioned[]>();

        for (const date of viewDates) {
            map.set(date.toSQLDate(), computeTimedItems(date));
        }

        return map;
    });

    const allDayItemsByDay = computed(() => {
        const map = new Map<string | null, FluxCalendarItemData[]>();

        for (const date of viewDates) {
            const dateKey = date.toSQLDate();
            map.set(dateKey, items.filter(item => item.allDay && item.date.toSQLDate() === dateKey));
        }

        return map;
    });

    const hourLabels = computed<Map<number, string>>(() => {
        const map = new Map<number, string>();

        for (const hour of unref(hours)) {
            map.set(hour, DateTime.fromObject({hour}).toFormat('HH:mm'));
        }

        return map;
    });

    onBeforeUnmount(() => {
        document.removeEventListener('mousemove', onResizeMove);
        document.removeEventListener('mouseup', onResizeEnd);
        clearDropTargetCache();
    });

    function isToday(date: DateTime): boolean {
        return date.hasSame(DateTime.now(), 'day');
    }

    function formatDayHeader(date: DateTime): string {
        if (dayCount === 1) {
            return date.toLocaleString({weekday: 'long', day: 'numeric', month: 'long'});
        }

        if (dayCount === 2) {
            return date.toLocaleString({weekday: 'long', day: 'numeric', month: 'short'});
        }

        return date.toLocaleString({weekday: 'short', day: 'numeric'});
    }

    function getAllDayItems(date: DateTime): FluxCalendarItemData[] {
        return unref(allDayItemsByDay).get(date.toSQLDate()) ?? [];
    }

    function getTimedItems(date: DateTime): Positioned[] {
        return unref(timedItemsByDay).get(date.toSQLDate()) ?? [];
    }

    function computeTimedItems(date: DateTime): Positioned[] {
        const dateKey = date.toSQLDate();

        const matching = items
            .map(item => {
                if (item.allDay) {
                    return null;
                }

                const preview = unref(resizePreview);
                const effectiveDate = preview && preview.id === item.id ? preview.date : item.date;
                const effectiveDuration = preview && preview.id === item.id ? preview.duration : (item.duration ?? 60);

                if (effectiveDate.toSQLDate() !== dateKey) {
                    return null;
                }

                return {
                    id: item.id,
                    data: item,
                    date: effectiveDate,
                    duration: effectiveDuration
                };
            })
            .filter((entry): entry is { id: string | number; data: FluxCalendarItemData; date: DateTime; duration: number } => entry !== null)
            .sort((a, b) => a.date.toMillis() - b.date.toMillis());

        const lanes = assignLanes(matching);

        const [fromHour, toHour] = hourRange;
        const viewportStartMin = fromHour * 60;
        const viewportEndMin = toHour * 60;

        const out: Positioned[] = [];

        matching.forEach((entry, index) => {
            const start = entry.date.hour * 60 + entry.date.minute;
            const end = start + entry.duration;

            if (end <= viewportStartMin || start >= viewportEndMin) {
                return;
            }

            const clampedStart = Math.max(start, viewportStartMin);
            const clampedEnd = Math.min(end, viewportEndMin);
            const top = (clampedStart - viewportStartMin) * pixelsPerMinute;
            const height = Math.max(2, (clampedEnd - clampedStart) * pixelsPerMinute);

            const {lane, totalLanes} = lanes[index];
            const width = 100 / totalLanes;
            const left = lane * width;

            out.push({
                id: entry.id,
                data: entry.data,
                date: entry.date,
                duration: entry.duration,
                top,
                height,
                left,
                width,
                clippedTop: start < viewportStartMin,
                clippedBottom: end > viewportEndMin
            });
        });

        return out;
    }

    function assignLanes(matching: ReadonlyArray<{ readonly date: DateTime; readonly duration: number }>): { lane: number; totalLanes: number }[] {
        const intervals = matching.map(entry => {
            const start = entry.date.hour * 60 + entry.date.minute;

            return {start, end: start + entry.duration};
        });

        const clusters: number[] = [];
        let currentCluster = -1;
        let currentClusterEnd = -Infinity;

        for (let i = 0; i < intervals.length; ++i) {
            if (intervals[i].start >= currentClusterEnd) {
                ++currentCluster;
                currentClusterEnd = intervals[i].end;
            } else {
                currentClusterEnd = Math.max(currentClusterEnd, intervals[i].end);
            }

            clusters[i] = currentCluster;
        }

        const lanes: number[] = [];
        const clusterLaneEnds = new Map<number, number[]>();

        for (let i = 0; i < intervals.length; ++i) {
            const clusterId = clusters[i];

            if (!clusterLaneEnds.has(clusterId)) {
                clusterLaneEnds.set(clusterId, []);
            }

            const ends = clusterLaneEnds.get(clusterId)!;
            let assigned = -1;

            for (let laneIndex = 0; laneIndex < ends.length; ++laneIndex) {
                if (ends[laneIndex] <= intervals[i].start) {
                    assigned = laneIndex;
                    break;
                }
            }

            if (assigned === -1) {
                ends.push(intervals[i].end);
                assigned = ends.length - 1;
            } else {
                ends[assigned] = intervals[i].end;
            }

            lanes[i] = assigned;
        }

        const clusterTotal = new Map<number, number>();

        for (const [clusterId, ends] of clusterLaneEnds) {
            clusterTotal.set(clusterId, ends.length);
        }

        return intervals.map((_, i) => ({
            lane: lanes[i],
            totalLanes: clusterTotal.get(clusters[i])!
        }));
    }

    function snapToMinutes(minutes: number): number {
        return Math.round(minutes / snapMinutes) * snapMinutes;
    }

    function dateAtMinutes(date: DateTime, minutes: number): DateTime {
        return date.set({hour: Math.floor(minutes / 60), minute: minutes % 60, second: 0, millisecond: 0});
    }

    function invalidateDropRect(): void {
        cachedDropRect = null;
    }

    function attachScrollListener(target: HTMLElement): void {
        const scrollContainer = target.closest<HTMLElement>(`.${$style.timeGridBody}`);

        if (scrollListenerElement === scrollContainer) {
            return;
        }

        detachScrollListener();

        if (scrollContainer) {
            scrollContainer.addEventListener('scroll', invalidateDropRect, {passive: true});
            scrollListenerElement = scrollContainer;
        }
    }

    function detachScrollListener(): void {
        if (scrollListenerElement) {
            scrollListenerElement.removeEventListener('scroll', invalidateDropRect);
            scrollListenerElement = null;
        }
    }

    function getDropTargetRect(target: HTMLElement, fresh: boolean = false): DOMRect {
        if (fresh || cachedDropTarget !== target || !cachedDropRect) {
            cachedDropTarget = target;
            cachedDropRect = target.getBoundingClientRect();
            attachScrollListener(target);
        }

        return cachedDropRect;
    }

    function clearDropTargetCache(): void {
        cachedDropTarget = null;
        cachedDropRect = null;
        detachScrollListener();
    }

    function calculateDropMinutes(evt: DragEvent, fresh: boolean = false): number | null {
        const target = evt.currentTarget as HTMLElement | null;

        if (!target) {
            return null;
        }

        const rect = getDropTargetRect(target, fresh);
        const offsetY = evt.clientY - rect.top;
        const minuteFromTop = offsetY / pixelsPerMinute;
        const absoluteMinute = hourRange[0] * 60 + minuteFromTop;
        const snapped = snapToMinutes(absoluteMinute);

        return Math.max(hourRange[0] * 60, Math.min(hourRange[1] * 60 - snapMinutes, snapped));
    }

    function onColumnDragOver(date: DateTime, evt: DragEvent): void {
        if (!hasActiveDrag) {
            return;
        }

        evt.preventDefault();

        if (evt.dataTransfer) {
            evt.dataTransfer.dropEffect = 'move';
        }

        dropTargetDay.value = date.toSQLDate();
        dropTargetMinutes.value = calculateDropMinutes(evt);
        dropTargetAllDay.value = null;
    }

    function onColumnDragLeave(date: DateTime): void {
        if (unref(dropTargetDay) === date.toSQLDate()) {
            dropTargetDay.value = null;
            dropTargetMinutes.value = null;
            clearDropTargetCache();
        }
    }

    function onColumnDrop(date: DateTime, evt: DragEvent): void {
        evt.preventDefault();

        const minutes = calculateDropMinutes(evt, true) ?? hourRange[0] * 60;
        const toDate = dateAtMinutes(date, minutes);

        emit('timeGridDrop', toDate);
        dropTargetDay.value = null;
        dropTargetMinutes.value = null;
        clearDropTargetCache();
    }

    function onAllDayDragOver(date: DateTime, evt: DragEvent): void {
        if (!hasActiveDrag) {
            return;
        }

        evt.preventDefault();

        if (evt.dataTransfer) {
            evt.dataTransfer.dropEffect = 'move';
        }

        dropTargetAllDay.value = date.toSQLDate();
        dropTargetDay.value = null;
        dropTargetMinutes.value = null;
    }

    function onAllDayDragLeave(date: DateTime): void {
        if (unref(dropTargetAllDay) === date.toSQLDate()) {
            dropTargetAllDay.value = null;
        }
    }

    function onAllDayDrop(date: DateTime, evt: DragEvent): void {
        evt.preventDefault();
        emit('allDayDrop', date.startOf('day'));
        dropTargetAllDay.value = null;
    }

    function onResizeStart(positioned: Positioned, edge: 'top' | 'bottom', evt: MouseEvent): void {
        if (positioned.id == null) {
            return;
        }

        evt.preventDefault();
        evt.stopPropagation();

        resizeState.value = {
            id: positioned.id,
            edge,
            originalDate: positioned.date,
            originalDuration: positioned.duration,
            startY: evt.clientY
        };

        resizePreview.value = {
            id: positioned.id,
            date: positioned.date,
            duration: positioned.duration
        };

        document.addEventListener('mousemove', onResizeMove);
        document.addEventListener('mouseup', onResizeEnd);
    }

    function onResizeMove(evt: MouseEvent): void {
        const state = unref(resizeState);

        if (!state) {
            return;
        }

        const deltaY = evt.clientY - state.startY;
        const deltaMinutes = deltaY / pixelsPerMinute;
        const snappedDelta = snapToMinutes(deltaMinutes);

        const minDuration = snapMinutes;
        const rangeStartMin = hourRange[0] * 60;
        const rangeEndMin = hourRange[1] * 60;

        if (state.edge === 'bottom') {
            const newDuration = Math.max(minDuration, state.originalDuration + snappedDelta);
            const startMin = state.originalDate.hour * 60 + state.originalDate.minute;
            const clampedDuration = Math.min(newDuration, rangeEndMin - startMin);

            resizePreview.value = {
                id: state.id,
                date: state.originalDate,
                duration: clampedDuration
            };
        } else {
            const originalStartMin = state.originalDate.hour * 60 + state.originalDate.minute;
            const originalEndMin = originalStartMin + state.originalDuration;
            const newStartMin = Math.max(rangeStartMin, Math.min(originalEndMin - minDuration, originalStartMin + snappedDelta));
            const newDuration = originalEndMin - newStartMin;
            const newDate = dateAtMinutes(state.originalDate, newStartMin);

            resizePreview.value = {
                id: state.id,
                date: newDate,
                duration: newDuration
            };
        }
    }

    function onResizeEnd(): void {
        document.removeEventListener('mousemove', onResizeMove);
        document.removeEventListener('mouseup', onResizeEnd);

        const state = unref(resizeState);
        const preview = unref(resizePreview);

        resizeState.value = null;
        resizePreview.value = null;

        if (!state || !preview) {
            return;
        }

        if (preview.date.toMillis() === state.originalDate.toMillis()
            && preview.duration === state.originalDuration) {
            return;
        }

        emit('resize', {
            id: state.id,
            fromDate: state.originalDate,
            toDate: preview.date,
            fromDuration: state.originalDuration,
            toDuration: preview.duration
        });
    }
</script>
