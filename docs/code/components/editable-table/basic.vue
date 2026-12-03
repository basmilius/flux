<template>
    <FluxEditableTable>
        <template #header>
            <FluxTableRow>
                <FluxTableHeader :min-width="200">Task</FluxTableHeader>
                <FluxTableHeader :width="200">Owner</FluxTableHeader>
            </FluxTableRow>
        </template>

        <FluxTableRow
            v-for="task of tasks"
            :key="task.id">
            <FluxTableCell>
                <FluxFormInput v-model="task.title"/>
            </FluxTableCell>

            <FluxTableCell>
                <FluxFormSelect
                    v-model="task.owner"
                    :options="owners"/>
            </FluxTableCell>
        </FluxTableRow>
    </FluxEditableTable>
</template>

<script
    setup
    lang="ts">
    import { FluxEditableTable, FluxFormInput, FluxFormSelect, FluxTableCell, FluxTableHeader, FluxTableRow } from '@flux-ui/components';
    import { ref } from 'vue';

    const owners = [
        {label: 'Anna', value: 'anna'},
        {label: 'Bram', value: 'bram'}
    ];

    const tasks = ref([
        {id: 1, title: 'Print badges', owner: 'anna'},
        {id: 2, title: 'Book the caterer', owner: 'bram'}
    ]);
</script>
