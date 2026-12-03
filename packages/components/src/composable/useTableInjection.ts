import { inject, ref } from 'vue';
import { FluxTableInjectionKey } from '~flux/components/data';

export default function () {
    return inject(FluxTableInjectionKey, () => ({
        activeRow: ref(null),
        columns: ref([]),
        isEditable: ref(false),
        pinnedEdges: ref({end: -1, start: -1}),
        pinnedOffsets: ref(new Map<number, number>()),
        grabbedRowId: ref(null),
        hasDragRows: ref(false),
        registerColumn: () => () => {
        },
        registerDragRow: () => () => {
        },
        registerTreeNode: () => () => {
        },
        onHandleDragStart: () => {
        },
        onHandleDragEnd: () => {
        },
        onHandleKeyDown: () => {
        },
        onRowDragOver: () => {
        },
        onRowDrop: () => {
        }
    }), true);
}
