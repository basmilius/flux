import { type KeyboardGrabMessages, useKeyboardGrab } from '@flux-ui/internals';
import type { FluxTableMoveEvent } from '@flux-ui/types';
import { computed, type MaybeRefOrGetter, nextTick, ref, type Ref, shallowReactive } from 'vue';

type DragRowRegistration = {
    readonly element: Readonly<Ref<HTMLElement | null>>;
    readonly id: Readonly<Ref<string | number | undefined>>;
    readonly group: Readonly<Ref<string | number | undefined>>;
};

export type DragRow<T> = {
    readonly row: T;
    readonly id?: string | number;
    readonly group?: string | number;
};

export type DragBlock<T> = {
    readonly id: string | number;
    readonly group: string | number | undefined;
    readonly parent: DragBlock<T> | null;
    readonly rows: T[];
};

const DRAGGING_ATTRIBUTE = 'data-flux-table-dragging';
const GROUP_ROW_ATTRIBUTE = 'data-flux-table-group-row';

/**
 * Splits rows into the blocks that move together. A row with a drag id starts a block that runs until the next
 * row of its own group or of a group above it. A group that is not open yet nests under the block before it.
 */
export function buildDragBlocks<T>(rows: Iterable<DragRow<T>>): DragBlock<T>[] {
    const blocks: DragBlock<T>[] = [];
    const open: DragBlock<T>[] = [];

    for (const {row, id, group} of rows) {
        if (id !== undefined) {
            const sibling = open.findLastIndex(block => block.group === group);

            if (sibling !== -1) {
                open.length = sibling;
            }

            const block: DragBlock<T> = {id, group, parent: open.at(-1) ?? null, rows: []};

            blocks.push(block);
            open.push(block);
        }

        for (const block of open) {
            block.rows.push(row);
        }
    }

    return blocks;
}

/**
 * Returns the blocks the block with this id can move among, itself included.
 */
export function siblingBlocks<T>(blocks: readonly DragBlock<T>[], id: string | number | null): DragBlock<T>[] {
    const block = blocks.find(candidate => candidate.id === id);

    if (!block) {
        return [];
    }

    return blocks.filter(candidate => candidate.parent === block.parent && candidate.group === block.group);
}

/**
 * Moves the blocks of {@link buildDragBlocks} among their siblings, with the pointer or the keyboard. The table
 * renders slots and does not own the rows, so it only reports a move.
 */
export function useTableDrag(body: Readonly<Ref<HTMLElement | null>>, onMove: (event: FluxTableMoveEvent) => void, messages?: MaybeRefOrGetter<Partial<KeyboardGrabMessages>>) {
    const registrations = shallowReactive(new Set<DragRowRegistration>());
    const draggedRowId = ref<string | number | null>(null);
    const grabbedRowId = ref<string | number | null>(null);
    const focusedRowId = ref<string | number | null>(null);
    const dropIndicatorTop = ref<number | null>(null);

    const hasDragRows = computed(() => {
        for (const registration of registrations) {
            if (registration.id.value !== undefined) {
                return true;
            }
        }

        return false;
    });

    let siblings: DragBlock<HTMLElement>[] = [];
    let siblingOfRow = new Map<Element, number>();
    let dropIndex: number | null = null;
    let markedRows: HTMLElement[] = [];

    const {handleKeyDown, release} = useKeyboardGrab<string | number | null>({
        isDraggable: computed(() => draggedRowId.value === null),
        itemId: focusedRowId,
        grabbedId: grabbedRowId,
        messages,
        onGrab() {
            grabbedRowId.value = focusedRowId.value;

            return nextBlockId(focusedRowId.value);
        },
        onMove(direction) {
            const rowId = grabbedRowId.value;

            if (rowId === null || (direction !== 'up' && direction !== 'down')) {
                return;
            }

            const ids = siblingIds(rowId);
            const index = ids.indexOf(rowId);
            const isAtEdge = direction === 'up' ? index <= 0 : index === -1 || index === ids.length - 1;

            if (isAtEdge) {
                return;
            }

            onMove({rowId, beforeRowId: ids[direction === 'up' ? index - 1 : index + 2]});
            refocus(rowId);
        },
        onCommit() {
            grabbedRowId.value = null;
        },
        onCancel(origin) {
            const rowId = grabbedRowId.value;
            grabbedRowId.value = null;

            if (rowId === null || nextBlockId(rowId) === origin) {
                return;
            }

            onMove({rowId, beforeRowId: origin ?? undefined});
            refocus(rowId);
        }
    });

    function registerDragRow(element: Readonly<Ref<HTMLElement | null>>, id: Readonly<Ref<string | number | undefined>>, group: Readonly<Ref<string | number | undefined>>): () => void {
        const registration: DragRowRegistration = {element, id, group};

        registrations.add(registration);

        return () => {
            registrations.delete(registration);
        };
    }

    function collectBlocks(): DragBlock<HTMLElement>[] {
        const registered = new Map<Element, DragRowRegistration>();

        for (const registration of registrations) {
            const element = registration.element.value;

            if (element && registration.id.value !== undefined) {
                registered.set(element, registration);
            }
        }

        const bodyElement = body.value;

        if (!bodyElement) {
            return [];
        }

        const rows: DragRow<HTMLElement>[] = [];

        // A nested table has a row group of its own, while the rows of a FluxTableGroup still belong to
        // this body.
        for (const row of bodyElement.querySelectorAll<HTMLElement>('[role="row"]')) {
            if (row.closest('[role="rowgroup"]') !== bodyElement || row.hasAttribute(GROUP_ROW_ATTRIBUTE)) {
                continue;
            }

            const registration = registered.get(row);

            rows.push({row, id: registration?.id.value, group: registration?.group.value});
        }

        return buildDragBlocks(rows);
    }

    function siblingIds(id: string | number | null): (string | number)[] {
        return siblingBlocks(collectBlocks(), id).map(block => block.id);
    }

    function nextBlockId(id: string | number | null): string | number | null {
        const ids = siblingIds(id);
        const index = ids.indexOf(id as string | number);

        return index === -1 ? null : ids[index + 1] ?? null;
    }

    function findHandle(id: string | number): HTMLElement | null {
        for (const registration of registrations) {
            if (registration.id.value === id) {
                return registration.element.value?.querySelector<HTMLElement>('[data-flux-table-drag-handle]') ?? null;
            }
        }

        return null;
    }

    function refocus(id: string | number): void {
        nextTick(() => findHandle(id)?.focus());
    }

    // A plain row is `display: contents` and has no box of its own, so this measures its first cell.
    function rowRect(row: HTMLElement): DOMRect | null {
        const rect = row.getBoundingClientRect();

        if (rect.height > 0) {
            return rect;
        }

        const cellRect = row.firstElementChild?.getBoundingClientRect();

        return cellRect && cellRect.height > 0 ? cellRect : null;
    }

    function blockBounds(block: DragBlock<HTMLElement>): { readonly top: number; readonly bottom: number } | null {
        let top: number | null = null;
        let bottom: number | null = null;

        for (const row of block.rows) {
            const rect = rowRect(row);

            if (!rect) {
                continue;
            }

            top ??= rect.top;
            bottom = rect.bottom;
        }

        return top !== null && bottom !== null ? {top, bottom} : null;
    }

    function setDragging(rows: HTMLElement[]): void {
        for (const row of markedRows) {
            row.removeAttribute(DRAGGING_ATTRIBUTE);
        }

        for (const row of rows) {
            row.setAttribute(DRAGGING_ATTRIBUTE, '');
        }

        markedRows = rows;
    }

    function clearDropTarget(): void {
        dropIndex = null;
        dropIndicatorTop.value = null;
    }

    function onHandleDragStart(id: string | number, evt: DragEvent): void {
        grabbedRowId.value = null;
        release();

        siblings = siblingBlocks(collectBlocks(), id);
        siblingOfRow = new Map(siblings.flatMap((block, index) => block.rows.map(row => [row, index] as const)));

        const block = siblings.find(candidate => candidate.id === id);

        if (!block) {
            evt.preventDefault();

            return;
        }

        draggedRowId.value = id;
        clearDropTarget();

        if (evt.dataTransfer) {
            evt.dataTransfer.effectAllowed = 'move';
            evt.dataTransfer.setData('text/plain', String(id));

            const cell = (evt.currentTarget as HTMLElement).closest<HTMLElement>('[role="cell"]');

            if (cell) {
                evt.dataTransfer.setDragImage(cell, 12, 12);
            }
        }

        // The browser takes its drag image after this handler, so dimming the rows now would dim the image too.
        requestAnimationFrame(() => {
            if (draggedRowId.value === id) {
                setDragging(block.rows);
            }
        });
    }

    function onHandleDragEnd(): void {
        draggedRowId.value = null;
        siblings = [];
        siblingOfRow = new Map();
        clearDropTarget();
        setDragging([]);
    }

    function onHandleKeyDown(id: string | number, evt: KeyboardEvent): void {
        focusedRowId.value = id;
        handleKeyDown(evt);
    }

    function onRowDragOver(row: HTMLElement, evt: DragEvent): void {
        if (draggedRowId.value === null) {
            return;
        }

        const index = siblingOfRow.get(row);

        // Without preventDefault() the browser refuses the drop and shows that in the cursor.
        if (index === undefined) {
            clearDropTarget();

            return;
        }

        evt.preventDefault();

        if (evt.dataTransfer) {
            evt.dataTransfer.dropEffect = 'move';
        }

        const bounds = blockBounds(siblings[index]);
        const bodyTop = body.value?.getBoundingClientRect().top;

        if (!bounds || bodyTop === undefined) {
            return;
        }

        const isBefore = evt.clientY < (bounds.top + bounds.bottom) / 2;
        const target = isBefore ? index : index + 1;
        const from = siblings.findIndex(block => block.id === draggedRowId.value);

        if (target === from || target === from + 1) {
            clearDropTarget();

            return;
        }

        dropIndex = target;
        dropIndicatorTop.value = (isBefore ? bounds.top : bounds.bottom) - bodyTop;
    }

    function onRowDrop(evt: DragEvent): void {
        const rowId = draggedRowId.value;

        if (rowId === null) {
            return;
        }

        evt.preventDefault();

        const target = dropIndex;
        const beforeRowId = target !== null ? siblings[target]?.id : undefined;

        onHandleDragEnd();

        if (target !== null) {
            onMove({rowId, beforeRowId});
        }
    }

    function onBodyFocusOut(): void {
        const rowId = grabbedRowId.value;

        if (rowId === null) {
            return;
        }

        // A move re-renders the rows, which blurs the handle until refocus() gives the focus back. Only a
        // focus that stays elsewhere commits the grab.
        setTimeout(() => {
            if (grabbedRowId.value !== rowId || document.activeElement === findHandle(rowId)) {
                return;
            }

            grabbedRowId.value = null;
            release();
        });
    }

    function onBodyDragLeave(evt: DragEvent): void {
        if (draggedRowId.value === null || body.value?.contains(evt.relatedTarget as Node | null)) {
            return;
        }

        clearDropTarget();
    }

    return {
        dropIndicatorTop,
        grabbedRowId,
        hasDragRows,
        onBodyDragLeave,
        onBodyFocusOut,
        onHandleDragEnd,
        onHandleDragStart,
        onHandleKeyDown,
        onRowDragOver,
        onRowDrop,
        registerDragRow
    };
}
