<template>
    <div
        ref="row"
        v-show="!isHidden"
        :class="clsx(
            $style.tableRow,
            isClickable && !isLinked && $style.isClickable,
            isLinked && $style.isLinked,
            isLinkWrapped && $style.isLinkWrapped,
            isSelected && $style.isSelected,
            color && $style.isColored,
            color === 'gray' && $style.tableRowGray,
            color === 'primary' && $style.tableRowPrimary,
            color === 'danger' && $style.tableRowDanger,
            color === 'info' && $style.tableRowInfo,
            color === 'success' && $style.tableRowSuccess,
            color === 'warning' && $style.tableRowWarning
        )"
        :data-flux-table-row-focus="isClickable && !isLinked ? '' : undefined"
        role="row"
        :tabindex="isLinked ? undefined : tabindex"
        @click="onClick"
        @dragover="onDragOver"
        @drop="onRowDrop"
        @focusin="onFocusin"
        @keydown="onKeydown">
        <FluxPressable
            v-if="isLinked"
            ref="link"
            :class="$style.tableRowLink"
            :component-type="to ? 'route' : 'link'"
            data-flux-table-row-focus
            slot="link"
            :aria-label="linkLabel"
            :href="href"
            :rel="rel"
            :tabindex="tabindex"
            :target="target"
            :to="to"/>

        <slot/>
    </div>
</template>

<script
    lang="ts"
    setup>
    import type { FluxColor, FluxTo } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import { type ComponentPublicInstance, computed, onUnmounted, provide, toRef, useTemplateRef, type VNode, watch } from 'vue';
    import { useTableInjection } from '~flux/components/composable';
    import { resolveColumnIndex, useShadowLink } from '~flux/components/composable/private';
    import { FluxTableRowInjectionKey } from '~flux/components/data';
    import FluxPressable from '../FluxPressable.vue';
    import $style from '~flux/components/css/component/Table.module.scss';

    const emit = defineEmits<{
        rowClick: [columnIndex: number, event: MouseEvent];
    }>();

    const {
        dragGroup,
        dragId,
        href,
        isClickable,
        isHidden,
        to
    } = defineProps<{
        readonly color?: FluxColor;
        readonly dragGroup?: string | number;
        readonly dragId?: string | number;
        readonly href?: string;
        readonly isClickable?: boolean;
        readonly isHidden?: boolean;
        readonly isSelected?: boolean;
        readonly linkLabel?: string;
        readonly rel?: string;
        readonly target?: string;
        readonly to?: FluxTo;
    }>();

    defineSlots<{
        default(): VNode[];
    }>();

    const INTERACTIVE_SELECTOR = 'a, button, input, label, select, textarea, [role="button"]';
    const FOCUS_SELECTOR = '[data-flux-table-row-focus][tabindex]';

    const link = useTemplateRef<ComponentPublicInstance>('link');
    const row = useTemplateRef('row');

    const {activeRow, onRowDragOver, onRowDrop, registerDragRow} = useTableInjection();
    const isLinkWrapped = useShadowLink(row, link, () => to != null);

    const dragIdRef = toRef(() => dragId);

    onUnmounted(registerDragRow(row, dragIdRef, toRef(() => dragGroup)));

    provide(FluxTableRowInjectionKey, {
        dragId: dragIdRef
    });

    const isLinked = computed(() => to != null || (href != null && href !== ''));

    const tabindex = computed(() => {
        if ((!isClickable && !isLinked.value) || isHidden) {
            return undefined;
        }

        return activeRow.value === null || activeRow.value === row.value ? 0 : -1;
    });

    watch(() => isHidden, hidden => {
        if (hidden && activeRow.value === row.value) {
            activeRow.value = null;
        }
    });

    onUnmounted(() => {
        if (activeRow.value === row.value) {
            activeRow.value = null;
        }
    });

    function isFocusTarget(target: EventTarget | null, row: HTMLElement): boolean {
        return target instanceof HTMLElement && target.matches('[data-flux-table-row-focus]') && target.closest('[role="row"]') === row;
    }

    function onDragOver(event: DragEvent): void {
        onRowDragOver(event.currentTarget as HTMLElement, event);
    }

    function onFocusin(event: FocusEvent): void {
        const current = event.currentTarget as HTMLElement;

        if (!isFocusTarget(event.target, current)) {
            return;
        }

        activeRow.value = current;
    }

    function onClick(event: MouseEvent): void {
        if (isLinked.value) {
            return;
        }

        const target = event.target as HTMLElement | null;

        if (target?.closest(INTERACTIVE_SELECTOR)) {
            return;
        }

        const cell = target?.closest('[role="cell"], [role="columnheader"]');

        emit('rowClick', resolveColumnIndex(cell), event);
    }

    function onKeydown(event: KeyboardEvent): void {
        const current = event.currentTarget as HTMLElement;

        if (!isFocusTarget(event.target, current)) {
            return;
        }

        if ((event.key === 'Enter' || event.key === ' ') && !isLinked.value) {
            event.preventDefault();
            current.click();
            return;
        }

        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown' && event.key !== 'Home' && event.key !== 'End') {
            return;
        }

        event.preventDefault();

        const targets = Array.from(current.closest('[role="table"]')?.querySelectorAll<HTMLElement>(FOCUS_SELECTOR) ?? []);
        const index = targets.indexOf(event.target as HTMLElement);

        if (index === -1) {
            return;
        }

        switch (event.key) {
            case 'ArrowUp':
                targets[index - 1]?.focus();
                break;

            case 'ArrowDown':
                targets[index + 1]?.focus();
                break;

            case 'Home':
                targets[0]?.focus();
                break;

            case 'End':
                targets[targets.length - 1]?.focus();
                break;
        }
    }
</script>
