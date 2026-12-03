<template>
    <FluxTable>
        <template
            v-for="(_, name) of $slots"
            :key="name"
            #[name]="slotProps">
            <slot
                :name="name"
                v-bind="slotProps ?? {}"/>
        </template>
    </FluxTable>
</template>

<script
    lang="ts"
    setup>
    import { provide } from 'vue';
    import { FluxEditableTableInjectionKey } from '~flux/components/data';
    import FluxTable from './FluxTable.vue';

    provide(FluxEditableTableInjectionKey, true);
</script>
