import { useKeyboardGrab } from '@flux-ui/internals';
import type { FluxTableMoveEvent } from '@flux-ui/types';
import { computed, nextTick, ref, type Ref, shallowReactive } from 'vue';

type DragRowRegistration = {
    readonly element: Readonly<Ref<HTMLElement | null>>;
    readonly id: Readonly<Ref<string | number | undefined>>;
};

type DragBlock = {
    readonly id: string | number;
    readonly rows: HTMLElement[];
};

const DRAGGING_ATTRIBUTE = 'data-flux-table-dragging';

/**
 * Lets the rows of a table be reordered by a drag handle, with the pointer or
 * with the keyboard. A row with a drag id starts a block; the rows after it
 * without one, such as the children of a tree node, belong to that block. A
 * block moves as a whole, and a drop anywhere on it lands before or after it.
 *
 * The table renders slots, so it never owns the rows: it only reports the move
 * and leaves the reordering to the data behind them.
 */
export function useTableDrag(body: Readonly<Ref<HTMLElement | null>>, onMove: (event: FluxTableMoveEvent) => void) {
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

    // A pointer drag never changes the rows while it runs, so the blocks are read
    // once at its start instead of on every dragover.
    let blocks: DragBlock[] = [];
    let blockOfRow = new Map<Element, number>();
    let dropIndex: number | null = null;
    let markedRows: HTMLElement[] = [];

    const {handleKeyDown, release} = useKeyboardGrab<string | number | null>({
        isDraggable: computed(() => draggedRowId.value === null),
        itemId: focusedRowId,
        grabbedId: grabbedRowId,
        onGrab() {
            grabbedRowId.value = focusedRowId.value;

            return nextBlockId(focusedRowId.value);
        },
        onMove(direction) {
            const rowId = grabbedRowId.value;

            if (rowId === null || (direction !== 'up' && direction !== 'down')) {
                return;
            }

            const ids = collectBlocks().map(block => block.id);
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

    function registerDragRow(element: Readonly<Ref<HTMLElement | null>>, id: Readonly<Ref<string | number | undefined>>): () => void {
        const registration: DragRowRegistration = {element, id};

        registrations.add(registration);

        return () => {
            registrations.delete(registration);
        };
    }

    function collectBlocks(): DragBlock[] {
        const ids = new Map<Element, string | number>();

        for (const registration of registrations) {
            const element = registration.element.value;
            const id = registration.id.value;

            if (element && id !== undefined) {
                ids.set(element, id);
            }
        }

        const collected: DragBlock[] = [];

        for (const child of body.value?.children ?? []) {
            if (child.getAttribute('role') !== 'row') {
                continue;
            }

            const id = ids.get(child);

            if (id !== undefined) {
                collected.push({id, rows: [child as HTMLElement]});
            } else {
                collected[collected.length - 1]?.rows.push(child as HTMLElement);
            }
        }

        return collected;
    }

    function nextBlockId(id: string | number | null): string | number | null {
        const ids = collectBlocks().map(block => block.id);
        const index = ids.indexOf(id as string | number);

        return index === -1 ? null : ids[index + 1] ?? null;
    }

    function refocus(id: string | number): void {
        nextTick(() => {
            for (const registration of registrations) {
                if (registration.id.value === id) {
                    registration.element.value?.querySelector<HTMLElement>('[data-flux-table-drag-handle]')?.focus();

                    return;
                }
            }
        });
    }

    // A plain row is display: contents and has no box of its own; its first cell
    // stands in for it.
    function rowRect(row: HTMLElement): DOMRect | null {
        const rect = row.getBoundingClientRect();

        if (rect.height > 0) {
            return rect;
        }

        const cellRect = row.firstElementChild?.getBoundingClientRect();

        return cellRect && cellRect.height > 0 ? cellRect : null;
    }

    function blockBounds(block: DragBlock): { readonly top: number; readonly bottom: number } | null {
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

        blocks = collectBlocks();
        blockOfRow = new Map(blocks.flatMap((block, index) => block.rows.map(row => [row, index] as const)));

        const block = blocks.find(candidate => candidate.id === id);

        if (!block) {
            evt.preventDefault();

            return;
        }

        draggedRowId.value = id;
        clearDropTarget();

        if (evt.dataTransfer) {
            evt.dataTransfer.effectAllowed = 'move';
            evt.dataTransfer.setData('text/plain', String(id));

            // The handle alone makes a poor drag image; the cell it sits in
            // usually names the row.
            const cell = (evt.currentTarget as HTMLElement).closest<HTMLElement>('[role="cell"]');

            if (cell) {
                evt.dataTransfer.setDragImage(cell, 12, 12);
            }
        }

        // The browser takes its drag image after this handler; dimming the rows
        // right away would dim the image along with them.
        requestAnimationFrame(() => {
            if (draggedRowId.value === id) {
                setDragging(block.rows);
            }
        });
    }

    function onHandleDragEnd(): void {
        draggedRowId.value = null;
        blocks = [];
        blockOfRow = new Map();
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

        const index = blockOfRow.get(row);

        if (index === undefined) {
            return;
        }

        evt.preventDefault();

        if (evt.dataTransfer) {
            evt.dataTransfer.dropEffect = 'move';
        }

        const bounds = blockBounds(blocks[index]);
        const bodyTop = body.value?.getBoundingClientRect().top;

        if (!bounds || bodyTop === undefined) {
            return;
        }

        const isBefore = evt.clientY < (bounds.top + bounds.bottom) / 2;
        const target = isBefore ? index : index + 1;
        const from = blocks.findIndex(block => block.id === draggedRowId.value);

        // Dropping right before or right after itself leaves the block where it is.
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
        const beforeRowId = target !== null ? blocks[target]?.id : undefined;

        onHandleDragEnd();

        if (target !== null) {
            onMove({rowId, beforeRowId});
        }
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
        onHandleDragEnd,
        onHandleDragStart,
        onHandleKeyDown,
        onRowDragOver,
        onRowDrop,
        registerDragRow
    };
}
