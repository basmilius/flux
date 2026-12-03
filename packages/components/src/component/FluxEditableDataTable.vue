<template>
    <FluxDataTable v-bind="attrs">
        <template
            v-for="(_, name) of $slots"
            :key="name"
            #[name]="slotProps">
            <slot
                :name="name"
                v-bind="slotProps ?? {}"/>
        </template>
    </FluxDataTable>
</template>

<script
    lang="ts"
    setup>
    import { provide, useAttrs } from 'vue';
    import { FluxEditableTableInjectionKey } from '~flux/components/data';
    import FluxDataTable from './FluxDataTable.vue';

    defineOptions({
        inheritAttrs: false
    });

    // The props, models and events of the data table pass through as they are; the data
    // table checks them, so the wrapper does not repeat its generic props.
    const attrs = useAttrs() as { readonly items: Record<string, unknown>[] };

    provide(FluxEditableTableInjectionKey, true);
</script>
