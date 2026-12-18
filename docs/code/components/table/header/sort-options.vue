<template>
    <FluxPane>
        <FluxTable>
            <template #header>
                <FluxTableRow>
                    <FluxTableHeader
                        is-sortable
                        :sort="field === 'name' ? direction ?? undefined : undefined"
                        @sort="sortDirection => onSort('name', sortDirection)">
                        Name
                    </FluxTableHeader>

                    <FluxTableHeader
                        is-sortable
                        :sort="field === 'start' || field === 'filled' ? direction ?? undefined : undefined"
                        :sort-field="field ?? undefined"
                        :sort-options="periodOptions"
                        @sort="(sortDirection, option) => onSort(option ?? 'start', sortDirection)">
                        Period and progress
                    </FluxTableHeader>
                </FluxTableRow>
            </template>

            <FluxTableRow
                v-for="row of sortedRows"
                :key="row.name">
                <FluxTableCell>{{ row.name }}</FluxTableCell>
                <FluxTableCell>{{ row.start }} &middot; {{ row.filled }}% filled</FluxTableCell>
            </FluxTableRow>
        </FluxTable>
    </FluxPane>
</template>

<script
    setup
    lang="ts">
    import { FluxPane, FluxTable, FluxTableCell, FluxTableHeader, FluxTableRow } from '@flux-ui/components';
    import type { FluxTableSortOption } from '@flux-ui/types';
    import { computed, ref } from 'vue';

    type Field = 'name' | 'start' | 'filled';

    const rows = [
        {name: 'Alpha', start: '2026-03-02', filled: 40},
        {name: 'Bravo', start: '2026-01-12', filled: 100},
        {name: 'Charlie', start: '2026-02-23', filled: 0}
    ];

    const periodOptions: FluxTableSortOption[] = [
        {value: 'start', label: 'Start date', dataType: 'date'},
        {value: 'filled', label: 'Filled', dataType: 'numeric'}
    ];

    const field = ref<Field | null>('start');
    const direction = ref<'ascending' | 'descending' | null>('ascending');

    const sortedRows = computed(() => {
        const key = field.value;

        if (key === null || direction.value === null) {
            return rows;
        }

        const factor = direction.value === 'ascending' ? 1 : -1;

        return [...rows].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * factor);
    });

    function onSort(sortField: string, sortDirection: 'ascending' | 'descending' | null): void {
        field.value = sortDirection === null ? null : sortField as Field;
        direction.value = sortDirection;
    }
</script>
