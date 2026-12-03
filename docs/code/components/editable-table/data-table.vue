<template>
    <FluxPane>
        <FluxEditableDataTable
            :items="visibleItems"
            :limits="[4, 8]"
            :page="page"
            :per-page="perPage"
            :total="inventory.length"
            @limit="onLimit"
            @navigate="page = $event">
            <template #header>
                <FluxTableHeader :width="90">SKU</FluxTableHeader>
                <FluxTableHeader :min-width="200">Item</FluxTableHeader>
                <FluxTableHeader :width="150">Quantity</FluxTableHeader>

                <FluxTableHeader
                    align="center"
                    :width="100">
                    In stock
                </FluxTableHeader>
            </template>

            <template #sku="{item}">
                <FluxTableCell no-wrap>{{ item.sku }}</FluxTableCell>
            </template>

            <template #name="{item}">
                <FluxTableCell :error="item.name.trim() === '' ? 'Enter a name.' : null">
                    <FluxFormInput v-model="item.name"/>
                </FluxTableCell>
            </template>

            <template #quantity="{item}">
                <FluxTableCell>
                    <FluxFormNumberInput
                        v-model="item.quantity"
                        :min="0"/>
                </FluxTableCell>
            </template>

            <template #isStocked="{item}">
                <FluxTableCell>
                    <FluxToggle v-model="item.isStocked"/>
                </FluxTableCell>
            </template>
        </FluxEditableDataTable>
    </FluxPane>
</template>

<script
    setup
    lang="ts">
    import { FluxEditableDataTable, FluxFormInput, FluxFormNumberInput, FluxPane, FluxTableCell, FluxTableHeader, FluxToggle } from '@flux-ui/components';
    import { computed, ref } from 'vue';

    type InventoryItem = {
        readonly id: number;
        readonly sku: string;
        name: string;
        quantity: number | null;
        isStocked: boolean;
    };

    const inventory = ref<InventoryItem[]>([
        {id: 1, sku: 'A-01', name: 'Aurora Ceiling Light', quantity: 34, isStocked: true},
        {id: 2, sku: 'A-02', name: 'Borealis Standing Desk', quantity: 8, isStocked: true},
        {id: 3, sku: 'A-03', name: 'Cinder Ceramic Mug', quantity: 120, isStocked: true},
        {id: 4, sku: 'A-04', name: 'Delta Lounge Chair', quantity: 0, isStocked: false},
        {id: 5, sku: 'A-05', name: 'Ember Electric Kettle', quantity: 21, isStocked: true},
        {id: 6, sku: 'A-06', name: 'Flare Wall Sconce', quantity: 47, isStocked: true}
    ]);

    const page = ref(1);
    const perPage = ref(4);

    const visibleItems = computed(() => inventory.value.slice((page.value - 1) * perPage.value, page.value * perPage.value));

    function onLimit(limit: number): void {
        perPage.value = limit;
        page.value = 1;
    }
</script>
