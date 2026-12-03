<template>
    <FluxPane>
        <FluxTable
            is-hoverable
            @move="move">
            <template #header>
                <FluxTableRow>
                    <FluxTableHeader :min-width="240">Item</FluxTableHeader>
                    <FluxTableHeader is-shrinking>Price</FluxTableHeader>
                </FluxTableRow>
            </template>

            <FluxTableRow
                v-for="row in rows"
                :key="row.id"
                :drag-group="row.level === 1 ? 'product' : undefined"
                :drag-id="row.level < 2 ? row.id : undefined">
                <FluxTableTreeCell
                    :level="row.level"
                    :is-expandable="row.level < 2"
                    is-expanded>
                    {{ row.name }}
                </FluxTableTreeCell>

                <FluxTableCell is-numeric>{{ row.price }}</FluxTableCell>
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

    type Option = {
        readonly id: string;
        readonly name: string;
        readonly price: string;
    };

    type Product = {
        readonly id: string;
        readonly name: string;
        readonly price: string;
        readonly options: Option[];
    };

    type Category = {
        readonly id: string;
        readonly name: string;
        products: Product[];
    };

    const categories = ref<Category[]>([
        {
            id: 'coffee',
            name: 'Coffee',
            products: [
                {id: 'espresso', name: 'Espresso', price: '2.40', options: [{id: 'espresso-double', name: 'Double shot', price: '0.90'}]},
                {id: 'latte', name: 'Latte', price: '3.60', options: [{id: 'latte-oat', name: 'Oat milk', price: '0.50'}, {id: 'latte-vanilla', name: 'Vanilla syrup', price: '0.60'}]}
            ]
        },
        {
            id: 'bakery',
            name: 'Bakery',
            products: [
                {id: 'croissant', name: 'Croissant', price: '2.20', options: []},
                {id: 'muffin', name: 'Blueberry muffin', price: '2.80', options: [{id: 'muffin-warm', name: 'Warmed up', price: '0.00'}]}
            ]
        }
    ]);

    const rows = computed(() => categories.value.flatMap(category => [
        {id: category.id, level: 0, name: category.name, price: ''},
        ...category.products.flatMap(product => [
            {id: product.id, level: 1, name: product.name, price: product.price},
            ...product.options.map(option => ({id: option.id, level: 2, name: option.name, price: option.price}))
        ])
    ]));

    function move({rowId, beforeRowId}: FluxTableMoveEvent): void {
        const category = categories.value.find(category => category.products.some(product => product.id === rowId));

        if (category) {
            category.products = reorder(category.products, rowId, beforeRowId);
        } else {
            categories.value = reorder(categories.value, rowId, beforeRowId);
        }
    }

    function reorder<T extends { readonly id: string }>(items: T[], id: string | number, beforeId?: string | number): T[] {
        const next = items.filter(item => item.id !== id);
        const moved = items.find(item => item.id === id)!;
        const index = beforeId === undefined ? next.length : next.findIndex(item => item.id === beforeId);

        next.splice(index, 0, moved);

        return next;
    }
</script>
