<template>
    <FluxPane>
        <FluxTable
            is-hoverable
            @move="move">
            <template #header>
                <FluxTableRow>
                    <FluxTableHeader :min-width="240">Group</FluxTableHeader>
                    <FluxTableHeader is-shrinking>Members</FluxTableHeader>
                </FluxTableRow>
            </template>

            <FluxTableRow
                v-for="row in rows"
                :key="row.id"
                :drag-id="row.level === 0 ? row.id : undefined">
                <FluxTableTreeCell
                    :level="row.level"
                    :is-expandable="row.level === 0"
                    is-expanded>
                    {{ row.name }}
                </FluxTableTreeCell>

                <FluxTableCell is-numeric>{{ row.members }}</FluxTableCell>
            </FluxTableRow>
        </FluxTable>
    </FluxPane>
</template>

<script
    setup
    lang="ts">
    import { FluxPane, FluxTable, FluxTableCell, FluxTableHeader, FluxTableRow, FluxTableTreeCell } from '@flux-ui/components';
    import type { FluxTableMoveEvent } from '@flux-ui/types';
    import { computed, ref } from 'vue';

    type Group = {
        readonly id: string;
        readonly name: string;
        readonly teams: { readonly id: string; readonly name: string; readonly members: number }[];
    };

    const groups = ref<Group[]>([
        {id: 'design', name: 'Design', teams: [{id: 'brand', name: 'Brand', members: 4}, {id: 'product', name: 'Product', members: 7}]},
        {id: 'engineering', name: 'Engineering', teams: [{id: 'web', name: 'Web', members: 12}, {id: 'platform', name: 'Platform', members: 9}]},
        {id: 'sales', name: 'Sales', teams: [{id: 'field', name: 'Field', members: 6}]}
    ]);

    const rows = computed(() => groups.value.flatMap(group => [
        {id: group.id, level: 0, name: group.name, members: group.teams.reduce((sum, team) => sum + team.members, 0)},
        ...group.teams.map(team => ({id: team.id, level: 1, name: team.name, members: team.members}))
    ]));

    function move({rowId, beforeRowId}: FluxTableMoveEvent): void {
        const next = groups.value.filter(group => group.id !== rowId);
        const moved = groups.value.find(group => group.id === rowId)!;
        const index = beforeRowId === undefined ? next.length : next.findIndex(group => group.id === beforeRowId);

        next.splice(index, 0, moved);
        groups.value = next;
    }
</script>
