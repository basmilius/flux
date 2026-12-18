import { computed, type ComputedRef, type Ref, unref } from 'vue';
import type { FluxTableColumnDef } from '~flux/components/data';

export function getColumnSpan(element: Element): number {
    const span = Number.parseInt(element.getAttribute('aria-colspan') ?? '', 10);

    return Number.isNaN(span) || span < 1 ? 1 : span;
}

export function countColumns(row: Element | null | undefined): number {
    let count = 0;

    for (const cell of row?.children ?? []) {
        count += getColumnSpan(cell);
    }

    return count;
}

/**
 * Resolves the column a cell starts in. Its sibling index is wrong for every cell after a spanning one.
 */
export function resolveColumnIndex(element: Element | null | undefined): number {
    const parent = element?.parentElement;

    if (!parent) {
        return -1;
    }

    let index = 0;

    for (const sibling of parent.children) {
        if (sibling === element) {
            return index;
        }

        index += getColumnSpan(sibling);
    }

    return -1;
}

/**
 * Tracks the column a cell or header starts in. The columns are only read to re-resolve the index once they change.
 */
export function useTableColumnIndex(element: Readonly<Ref<HTMLElement | null>>, columns: Readonly<Ref<readonly FluxTableColumnDef[]>>): ComputedRef<number> {
    return computed(() => {
        void columns.value;

        return resolveColumnIndex(unref(element));
    });
}
