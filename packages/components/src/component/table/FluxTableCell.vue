<template>
    <div
        ref="cell"
        :class="clsx(
            $style.tableCell,
            isRaw && $style.isRaw,
            effectiveIsNumeric && $style.isNumeric,
            effectiveNoWrap && $style.isNoWrap,
            rowspan && $style.hasRowspan,
            pinnedSide === 'start' && $style.isPinnedStart,
            pinnedSide === 'end' && $style.isPinnedEnd,
            isPinnedEdge && $style.isPinnedEdge,
            isLinked && $style.isLinked,
            isLinkWrapped && $style.isLinkWrapped,
            isEditable && $formStyle.formCell,
            isEditable && error && $formStyle.isInvalid
        )"
        role="cell"
        :aria-colspan="colspan"
        :aria-rowspan="rowspan"
        :style="cellStyle"
        @focusin="isFocused = true"
        @focusout="onFocusOut"
        @mouseenter="isHovered = true"
        @mouseleave="isHovered = false">
        <FluxPressable
            v-if="isLinked"
            ref="link"
            :class="$style.tableCellLink"
            :component-type="to ? 'route' : 'link'"
            slot="link"
            :aria-label="linkLabel"
            :href="href"
            :rel="rel"
            :target="target"
            :to="to"/>

        <slot name="content">
            <slot/>
        </slot>

        <span
            v-if="isEditable && error"
            :id="errorId"
            :class="$formStyle.formCellError">
            {{ error }}
        </span>
    </div>
</template>

<script
    lang="ts"
    setup>
    import type { FluxTo } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import { type ComponentPublicInstance, computed, onUnmounted, provide, ref, unref, useId, useTemplateRef, type VNode, watch } from 'vue';
    import { useTableInjection } from '~flux/components/composable';
    import { useShadowLink, useTableColumnIndex } from '~flux/components/composable/private';
    import { addTooltip, FluxFormFieldInjectionKey, removeTooltip, updateTooltip } from '~flux/components/data';
    import FluxPressable from '../FluxPressable.vue';
    import $formStyle from '~flux/components/css/component/Form.module.scss';
    import $style from '~flux/components/css/component/Table.module.scss';

    const {
        align,
        colspan,
        contentDirection = 'row',
        contentGap,
        error,
        href,
        isNumeric,
        noWrap,
        pinned,
        rowspan,
        to,
        verticalAlign
    } = defineProps<{
        readonly align?: 'start' | 'center' | 'end';
        readonly colspan?: number;
        readonly contentDirection?: 'column' | 'row';
        readonly contentGap?: number;
        readonly error?: string | null;
        readonly href?: string;
        readonly isNumeric?: boolean;
        readonly linkLabel?: string;
        readonly noWrap?: boolean;
        readonly pinned?: boolean | 'start' | 'end';
        readonly rel?: string;
        readonly rowspan?: number;
        readonly target?: string;
        readonly to?: FluxTo;
        readonly verticalAlign?: 'start' | 'center' | 'end';
    }>();

    const slots = defineSlots<{
        default(): VNode[];
        content(): VNode[];
    }>();

    const cell = useTemplateRef('cell');
    const link = useTemplateRef<ComponentPublicInstance>('link');

    const isFocused = ref(false);
    const isHovered = ref(false);

    let tooltipId: number | null = null;

    const {
        columns,
        isEditable,
        pinnedEdges,
        pinnedOffsets
    } = useTableInjection();

    const columnIndex = useTableColumnIndex(cell, columns);
    const isLinkWrapped = useShadowLink(cell, link, () => to != null);
    const id = useId();
    const errorBaseId = useId();

    const isRaw = computed(() => 'content' in slots);

    // A cell can link somewhere else than its row, like a count that opens its own view.
    const isLinked = computed(() => to != null || (href != null && href !== ''));
    const columnSpan = computed(() => Math.max(colspan ?? 1, 1));

    // Spanning cells cover multiple columns, so their column's definition
    // (pinning, alignment, formatting) does not apply to them.
    const column = computed(() => colspan ? undefined : unref(columns)[columnIndex.value]);

    const effectiveAlign = computed(() => align ?? column.value?.align);
    const effectiveIsNumeric = computed(() => isNumeric || (column.value?.isNumeric ?? false));
    const effectiveNoWrap = computed(() => noWrap || (column.value?.noWrap ?? false));
    const effectiveVerticalAlign = computed(() => verticalAlign ?? column.value?.verticalAlign);

    const errorId = computed(() => error ? errorBaseId : undefined);
    const isInvalid = computed(() => !!error);
    const tooltipContent = computed(() => isEditable.value && error && (isFocused.value || isHovered.value) ? error : null);

    const pinnedSide = computed<'start' | 'end' | null>(() => {
        if (pinned === true || pinned === 'start') {
            return 'start';
        }

        if (pinned === 'end') {
            return 'end';
        }

        return column.value?.pinned ?? null;
    });

    // A spanning cell is the edge as soon as it covers the edge column, not only
    // when it starts there.
    const isPinnedEdge = computed(() => {
        if (!pinnedSide.value) {
            return false;
        }

        const edge = pinnedSide.value === 'start' ? pinnedEdges.value.start : pinnedEdges.value.end;

        return edge >= columnIndex.value && edge < columnIndex.value + columnSpan.value;
    });

    const cellStyle = computed(() => {
        const style: Record<string, string> = {};

        if (!isRaw.value) {
            style.flexFlow = contentDirection;

            if (contentGap != null) {
                style.gap = `${contentGap}px`;
            }

            if (effectiveAlign.value) {
                if (contentDirection === 'column') {
                    style.alignItems = effectiveAlign.value;
                } else {
                    style.justifyContent = effectiveAlign.value;
                }

                style.textAlign = effectiveAlign.value;
            }

            if (effectiveVerticalAlign.value) {
                if (contentDirection === 'column') {
                    style.justifyContent = effectiveVerticalAlign.value;
                } else {
                    style.alignItems = effectiveVerticalAlign.value;
                }
            }
        }

        if (colspan) {
            style.gridColumn = `span ${colspan}`;
        }

        if (rowspan) {
            style.gridRow = `span ${rowspan}`;
        }

        if (pinnedSide.value) {
            // The offsets are measured per column, from the edge the column is
            // pinned to; a spanning cell sits at the offset of the column it ends on.
            const offsetIndex = pinnedSide.value === 'start' ? columnIndex.value : columnIndex.value + columnSpan.value - 1;
            const offset = pinnedOffsets.value.get(offsetIndex) ?? 0;

            if (pinnedSide.value === 'start') {
                style.left = `${offset}px`;
            } else {
                style.right = `${offset}px`;
            }
        }

        return style;
    });

    // In an editable table the cell is the field: the column header labels its
    // control, and its error marks the control invalid.
    if (isEditable.value) {
        let controlCount = 0;

        provide(FluxFormFieldInjectionKey, {
            id,
            errorId,
            isInvalid,
            isLabelledBy: true,
            get labelId() {
                return column.value?.labelId;
            },
            registerControl: () => controlCount++ === 0 ? id : `${id}-${controlCount - 1}`
        });
    }

    watch(tooltipContent, content => {
        if (!content) {
            hideTooltip();
            return;
        }

        if (tooltipId !== null) {
            updateTooltip(tooltipId, {content});
            return;
        }

        tooltipId = addTooltip({
            content,
            direction: 'vertical',
            origin: unref(cell) ?? undefined
        });
    });

    onUnmounted(hideTooltip);

    function hideTooltip(): void {
        if (tooltipId === null) {
            return;
        }

        removeTooltip(tooltipId);
        tooltipId = null;
    }

    function onFocusOut(evt: FocusEvent): void {
        isFocused.value = unref(cell)?.contains(evt.relatedTarget as Node | null) ?? false;
    }
</script>
