<template>
    <Preview>
        <FluxPane>
            <FluxTable
                is-hoverable
                @move="move">
                <template #header>
                    <FluxTableRow>
                        <FluxTableHeader :min-width="240">Task</FluxTableHeader>
                        <FluxTableHeader is-shrinking>Owner</FluxTableHeader>
                    </FluxTableRow>
                </template>

                <FluxTableRow
                    v-for="task in tasks"
                    :key="task.id"
                    :drag-id="task.id">
                    <FluxTableCell>
                        <FluxTableDragHandle/>
                        {{ task.name }}
                    </FluxTableCell>

                    <FluxTableCell>{{ task.owner }}</FluxTableCell>
                </FluxTableRow>
            </FluxTable>
        </FluxPane>
    </Preview>
</template>

<script
    setup
    lang="ts">
    import { FluxPane, FluxTable, FluxTableCell, FluxTableDragHandle, FluxTableHeader, FluxTableRow } from '@flux-ui/components';
    import type { FluxTableMoveEvent } from '@flux-ui/types';
    import { ref } from 'vue';

    type Task = {
        readonly id: string;
        readonly name: string;
        readonly owner: string;
    };

    const tasks = ref<Task[]>([
        {id: 'design', name: 'Design the onboarding flow', owner: 'Mila'},
        {id: 'build', name: 'Build the sign-up form', owner: 'Jonas'},
        {id: 'review', name: 'Review the copy', owner: 'Sara'},
        {id: 'ship', name: 'Ship it', owner: 'Mila'}
    ]);

    function move({rowId, beforeRowId}: FluxTableMoveEvent): void {
        const next = tasks.value.filter(task => task.id !== rowId);
        const moved = tasks.value.find(task => task.id === rowId)!;
        const index = beforeRowId === undefined ? next.length : next.findIndex(task => task.id === beforeRowId);

        next.splice(index, 0, moved);
        tasks.value = next;
    }
</script>
