<template>
    <span
        v-if="dragId !== undefined"
        :class="$style.tableDragHandleSlot"
        :style="rows === undefined ? undefined : {'--flux-table-drag-handle-rows': rows}">
        <button
            :class="clsx($style.tableDragHandle, grabbedRowId === dragId && $style.isGrabbed)"
            data-flux-table-drag-handle
            draggable="true"
            type="button"
            aria-keyshortcuts="Space ArrowUp ArrowDown"
            :aria-label="translate('flux.tableReorderRow')"
            :aria-pressed="grabbedRowId === dragId"
            @dragend="onHandleDragEnd"
            @dragstart="onHandleDragStart(dragId, $event)"
            @keydown="onHandleKeyDown(dragId, $event)">
            <FluxIcon
                name="grip-lines"
                :size="16"/>
        </button>
    </span>

    <span
        v-else-if="hasDragRows"
        :class="$style.tableDragHandleSpacer"
        aria-hidden="true"/>
</template>

<script
    lang="ts"
    setup>
    import { clsx } from 'clsx';
    import { inject, ref } from 'vue';
    import { useTableInjection } from '~flux/components/composable';
    import { useTranslate } from '~flux/components/composable/private';
    import { FluxTableRowInjectionKey } from '~flux/components/data';
    import FluxIcon from '../FluxIcon.vue';
    import $style from '~flux/components/css/component/Table.module.scss';

    const {
        rows
    } = defineProps<{
        readonly rows?: number;
    }>();

    // A row that cannot move keeps the room of the grip, so the content after it
    // lines up with the rows that can.
    const {grabbedRowId, hasDragRows, onHandleDragEnd, onHandleDragStart, onHandleKeyDown} = useTableInjection();
    const {dragId} = inject(FluxTableRowInjectionKey, {dragId: ref(undefined)});

    const translate = useTranslate();
</script>
