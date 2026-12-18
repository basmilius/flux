<template>
    <div
        ref="base"
        :class="[
            $style.table,
            isColumnLinesHidden && $style.isColumnLinesHidden,
            isHoverable && $style.isHoverable,
            isSticky && $style.isSticky
        ]"
        :style="{'--flux-table-columns': gridTemplateColumns}">
        <div
            ref="grid"
            :class="$style.tableBase"
            role="table"
            :aria-busy="isLoading || undefined"
            :aria-describedby="slots.caption ? captionId : undefined"
            :aria-rowcount="ariaRowcount"
            :style="{gridTemplateRows: resolveGridTemplateRows()}">
            <div
                v-if="slots.header"
                ref="head"
                :class="[$style.tableHead, isSticky && $style.tableHeadSticky]"
                role="rowgroup">
                <slot name="header"/>
            </div>

            <div
                v-if="slots.default || slots.loading"
                ref="body"
                :class="$style.tableBody"
                role="rowgroup"
                @dragleave="onBodyDragLeave"
                @focusout="onBodyFocusOut">
                <slot
                    v-if="isLoading && slots.loading"
                    name="loading"/>

                <slot v-else/>

                <svg
                    v-if="treeLines"
                    :class="$style.tableTreeLines"
                    aria-hidden="true">
                    <path :d="treeLines"/>
                </svg>

                <div
                    v-if="dropIndicatorTop !== null"
                    :class="$style.tableDropIndicator"
                    :style="{top: `${dropIndicatorTop}px`}"
                    aria-hidden="true"/>
            </div>

            <FluxTableRow
                v-if="isFilled && !slots.empty"
                :class="$style.tableFill"
                aria-hidden="true">
                <FluxTableCell
                    v-for="n of fillCellCount"
                    :key="n"/>
            </FluxTableRow>

            <FluxTableRow
                v-if="slots.empty"
                :class="$style.tableEmptyFill">
                <div
                    :class="$style.tableCellBase"
                    role="cell"
                    :style="{gridColumn: '1 / -1'}">
                    <slot name="empty"/>
                </div>
            </FluxTableRow>

            <div
                v-if="slots.footer"
                ref="foot"
                :class="$style.tableFoot"
                role="rowgroup">
                <slot name="footer"/>
            </div>
        </div>

        <div
            v-if="slots.caption"
            :id="captionId"
            :class="[$style.tableCaption, captionSide === 'top' && $style.isTop]">
            <slot name="caption"/>
        </div>

        <div
            v-if="isLoading && !slots.loading"
            ref="loader"
            :class="$style.tableLoader">
            <FluxSpinner/>
        </div>

        <FluxPaneBody
            v-if="slots.pagination"
            :class="$style.tablePagination">
            <slot name="pagination"/>
        </FluxPaneBody>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { useScrollPosition } from '@basmilius/common';
    import { animationFrameDebounce } from '@basmilius/utils';
    import { computed, inject, onMounted, onScopeDispose, provide, type Ref, ref, shallowReactive, shallowRef, unref, useId, useTemplateRef, type VNode, watch, watchEffect } from 'vue';
    import type { FluxTableMoveEvent } from '@flux-ui/types';
    import { countColumns, getColumnSpan, useKeyboardGrabMessages, useTableDrag, useTableTree } from '~flux/components/composable/private';
    import { FluxEditableTableInjectionKey, type FluxTableColumnDef, FluxTableInjectionKey, type FluxTablePinnedEdges } from '~flux/components/data';
    import { subscribeToRootFontSize } from '~flux/components/util';
    import FluxPaneBody from '../FluxPaneBody.vue';
    import FluxSpinner from '../FluxSpinner.vue';
    import FluxTableCell from './FluxTableCell.vue';
    import FluxTableRow from './FluxTableRow.vue';
    import $style from '~flux/components/css/component/Table.module.scss';

    type ColumnRegistration = {
        readonly column: Readonly<Ref<FluxTableColumnDef>>;
        readonly element: Readonly<Ref<HTMLElement | null>>;
    };

    const emit = defineEmits<{
        move: [FluxTableMoveEvent];
    }>();

    const {
        captionSide = 'bottom',
        isColumnLinesHidden = false,
        isFilled = false,
        isHoverable = false,
        isLoading = false,
        isSticky = false
    } = defineProps<{
        readonly ariaRowcount?: number;
        readonly captionSide?: 'top' | 'bottom';
        readonly isColumnLinesHidden?: boolean;
        readonly isFilled?: boolean;
        readonly isHoverable?: boolean;
        readonly isLoading?: boolean;
        readonly isSticky?: boolean;
    }>();

    const slots = defineSlots<{
        default?(): VNode;
        caption?(): VNode;
        empty?(): VNode;
        footer?(): VNode;
        header?(): VNode;
        loading?(): VNode;
        pagination?(): VNode;
    }>();

    const base = useTemplateRef('base');
    const gridRef = useTemplateRef('grid');
    const headRef = useTemplateRef('head');
    const bodyRef = useTemplateRef('body');
    const footRef = useTemplateRef('foot');
    const loaderRef = useTemplateRef('loader');
    const {x, y} = useScrollPosition(base);

    const captionId = useId();

    const activeRow = ref<HTMLElement | null>(null);
    const headHeight = ref(0);
    const footHeight = ref(0);
    const maxScrollLeft = ref(0);
    const fallbackColumnCount = ref(0);
    const pinnedEdges = shallowRef<FluxTablePinnedEdges>({end: -1, start: -1});
    const pinnedOffsets = shallowRef(new Map<number, number>());
    const columnRegistrations = shallowReactive(new Set<ColumnRegistration>());

    const {measureTree, registerTreeNode, treeLines} = useTableTree(bodyRef);
    const {dropIndicatorTop, grabbedRowId, hasDragRows, onBodyDragLeave, onBodyFocusOut, onHandleDragEnd, onHandleDragStart, onHandleKeyDown, onRowDragOver, onRowDrop, registerDragRow} = useTableDrag(bodyRef, event => emit('move', event), useKeyboardGrabMessages());

    const isScrolledStart = computed(() => x.value > 0);
    const isScrollableEnd = computed(() => x.value < maxScrollLeft.value - 1);

    const sortedColumns = computed(() => {
        const registrations = Array.from(columnRegistrations);

        // Headers register during setup, before their element mounts. At that
        // point registration order matches render order, which keeps the
        // column template correct from the very first frame.
        if (registrations.some(registration => registration.element.value === null)) {
            return registrations.map(registration => registration.column.value);
        }

        return registrations
            .sort((a, b) => a.element.value!.compareDocumentPosition(b.element.value!) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
            .map(registration => registration.column.value);
    });

    const fillCellCount = computed(() => unref(sortedColumns).length || fallbackColumnCount.value);

    const gridTemplateColumns = computed(() => {
        const columns = unref(sortedColumns);

        if (columns.length === 0) {
            return fallbackColumnCount.value > 0 ? `repeat(${fallbackColumnCount.value}, auto)` : 'none';
        }

        return columns
            .map(column => {
                if (column.width !== undefined) {
                    return `${column.width}px`;
                }

                if (column.isShrinking) {
                    return 'auto';
                }

                if (column.minWidth === undefined && column.maxWidth === undefined) {
                    return '1fr';
                }

                const min = column.minWidth !== undefined ? `${column.minWidth}px` : 'auto';
                const max = column.maxWidth !== undefined ? `${column.maxWidth}px` : '1fr';

                return `minmax(${min}, ${max})`;
            })
            .join(' ');
    });

    // The grips push the tree markers aside without resizing anything.
    watch(hasDragRows, () => measureTree(), {flush: 'post'});

    watchEffect(() => {
        const baseEl = unref(base);

        if (!baseEl) {
            return;
        }

        if (isScrolledStart.value) {
            baseEl.setAttribute('data-scrolled-start', '');
        } else {
            baseEl.removeAttribute('data-scrolled-start');
        }

        if (isScrollableEnd.value) {
            baseEl.setAttribute('data-scrollable-end', '');
        } else {
            baseEl.removeAttribute('data-scrollable-end');
        }
    });

    watchEffect(() => {
        const loaderEl = unref(loaderRef);

        if (!loaderEl) {
            return;
        }

        const {style} = loaderEl;

        style.transform = `translate(${x.value}px, ${y.value}px)`;
        style.top = `${headHeight.value}px`;
        style.bottom = `${footHeight.value}px`;
        style.borderTopLeftRadius = headHeight.value > 0 ? '0' : '';
        style.borderTopRightRadius = headHeight.value > 0 ? '0' : '';
        style.borderBottomLeftRadius = footHeight.value > 0 ? '0' : '';
        style.borderBottomRightRadius = footHeight.value > 0 ? '0' : '';
    });

    // The columns registered during setup only reach the DOM with the next
    // template patch, which lands after ancestors' mounted hooks. Write the
    // template immediately so mounted-time measurements see the real layout.
    onMounted(() => {
        unref(base)?.style.setProperty('--flux-table-columns', gridTemplateColumns.value);
    });

    // The filler and empty rows are their own 1fr row tracks, so the layout
    // engine hands them the remaining height synchronously instead of a
    // measurement pass doing so a frame later. Slot presence is not reactive,
    // so this resolves during render instead of in a cached computed; a
    // late-appearing empty slot would otherwise never get its 1fr track.
    // The empty row takes over from the filler, so the two never split the height.
    function resolveGridTemplateRows(): string | undefined {
        const rows: string[] = [];

        if (slots.header) {
            rows.push('auto');
        }

        if (slots.default || slots.loading) {
            rows.push('auto');
        }

        if (isFilled || slots.empty) {
            rows.push('1fr');
        }

        if (slots.footer) {
            rows.push('auto');
        }

        return rows.length > 0 ? rows.join(' ') : undefined;
    }

    function registerColumn(element: Readonly<Ref<HTMLElement | null>>, column: Readonly<Ref<FluxTableColumnDef>>): () => void {
        const registration: ColumnRegistration = {column, element};

        columnRegistrations.add(registration);

        return () => {
            columnRegistrations.delete(registration);
        };
    }

    function measureFallbackColumns(): void {
        if (columnRegistrations.size > 0) {
            fallbackColumnCount.value = 0;
            return;
        }

        const firstRow = unref(bodyRef)?.querySelector(`:scope > .${$style.tableRow}`);
        fallbackColumnCount.value = countColumns(firstRow);
    }

    function areOffsetsEqual(a: Map<number, number>, b: Map<number, number>): boolean {
        if (a.size !== b.size) {
            return false;
        }

        for (const [index, offset] of a) {
            if (b.get(index) !== offset) {
                return false;
            }
        }

        return true;
    }

    function measurePinned(resolvedTemplate: string): void {
        const baseEl = unref(base);

        if (!baseEl) {
            return;
        }

        maxScrollLeft.value = baseEl.scrollWidth - baseEl.clientWidth;

        const columns = unref(sortedColumns);
        let startIndices = columns.map((column, index) => column.pinned === 'start' ? index : -1).filter(index => index >= 0);
        let endIndices = columns.map((column, index) => column.pinned === 'end' ? index : -1).filter(index => index >= 0);

        if (columns.length === 0) {
            startIndices = [];
            endIndices = [];

            let index = 0;

            for (const cell of unref(bodyRef)?.querySelector(`:scope > .${$style.tableRow}`)?.children ?? []) {
                const span = getColumnSpan(cell);
                const isStart = cell.classList.contains($style.isPinnedStart);
                const isEnd = cell.classList.contains($style.isPinnedEnd);

                // Both lists hold columns, not cells: a spanning cell pins every
                // column it covers, and each of those needs its own offset.
                for (let covered = index; covered < index + span; covered++) {
                    if (isStart) {
                        startIndices.push(covered);
                    } else if (isEnd) {
                        endIndices.push(covered);
                    }
                }

                index += span;
            }
        }

        const edges: FluxTablePinnedEdges = {
            end: endIndices[0] ?? -1,
            start: startIndices[startIndices.length - 1] ?? -1
        };

        if (edges.end !== pinnedEdges.value.end || edges.start !== pinnedEdges.value.start) {
            pinnedEdges.value = edges;
        }

        if (startIndices.length === 0 && endIndices.length === 0) {
            if (pinnedOffsets.value.size > 0) {
                pinnedOffsets.value = new Map();
            }

            return;
        }

        const widths = resolvedTemplate
            .split(' ')
            .map(track => Number.parseFloat(track))
            .filter(width => !Number.isNaN(width));

        const lefts: number[] = [];
        let acc = 0;

        for (const width of widths) {
            lefts.push(acc);
            acc += width;
        }

        const totalWidth = acc;
        const rights = lefts.map((left, index) => totalWidth - left - widths[index]);
        const offsets = new Map<number, number>();

        if (startIndices.length > 0) {
            const first = lefts[startIndices[0]];

            for (const index of startIndices) {
                offsets.set(index, lefts[index] - first);
            }
        }

        if (endIndices.length > 0) {
            const last = rights[endIndices[endIndices.length - 1]];

            for (const index of endIndices) {
                offsets.set(index, rights[index] - last);
            }
        }

        if (!areOffsetsEqual(offsets, pinnedOffsets.value)) {
            pinnedOffsets.value = offsets;
        }
    }

    let measuredTemplate: string | null = null;

    // WebKit does not recompute subgrid row heights after the resolved column
    // template changes; touching the rowgroup style after layout forces that
    // recomputation.
    function nudgeSubgridRows(resolvedTemplate: string): void {
        if (resolvedTemplate === measuredTemplate) {
            return;
        }

        measuredTemplate = resolvedTemplate;

        for (const rowGroup of [unref(headRef), unref(bodyRef), unref(footRef)]) {
            if (rowGroup) {
                rowGroup.style.gridAutoRows = rowGroup.style.gridAutoRows === 'max-content' ? '' : 'max-content';
            }
        }
    }

    let appliedHeadHeight: number | null = null;

    const measure = animationFrameDebounce(() => {
        const gridEl = unref(gridRef);

        headHeight.value = unref(headRef)?.offsetHeight ?? 0;
        footHeight.value = unref(footRef)?.offsetHeight ?? 0;
        measureFallbackColumns();

        if (headHeight.value !== appliedHeadHeight) {
            appliedHeadHeight = headHeight.value;
            unref(base)?.style.setProperty('--flux-table-head-height', `${headHeight.value}px`);
        }

        const resolvedTemplate = gridEl ? getComputedStyle(gridEl).gridTemplateColumns : '';

        measurePinned(resolvedTemplate);
        nudgeSubgridRows(resolvedTemplate);
    });

    watch(sortedColumns, () => measure());

    watch([base, headRef, bodyRef, footRef], ([baseEl, head, bodyEl, foot], _, onCleanup) => {
        if (typeof ResizeObserver === 'undefined') {
            return;
        }

        const observer = new ResizeObserver(measure);

        if (baseEl) {
            observer.observe(baseEl);
        }

        if (head) {
            observer.observe(head);
        }

        if (bodyEl) {
            observer.observe(bodyEl);
        }

        if (foot) {
            observer.observe(foot);
        }

        onCleanup(() => observer.disconnect());
    }, {immediate: true});

    onScopeDispose(subscribeToRootFontSize(measure));

    // FluxEditableTable and FluxEditableDataTable mark the table below them; a table nested
    // in one of its cells is a normal table again.
    const isEditable = inject(FluxEditableTableInjectionKey, false);

    provide(FluxEditableTableInjectionKey, false);

    provide(FluxTableInjectionKey, {
        activeRow,
        columns: sortedColumns,
        isEditable: computed(() => isEditable),
        pinnedEdges,
        pinnedOffsets,
        grabbedRowId,
        hasDragRows,
        registerColumn,
        registerDragRow,
        registerTreeNode,
        onHandleDragEnd,
        onHandleDragStart,
        onHandleKeyDown,
        onRowDragOver,
        onRowDrop
    });

    defineExpose({
        columns: sortedColumns
    });
</script>
