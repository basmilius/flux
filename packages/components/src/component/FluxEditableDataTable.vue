<script lang="ts">
    import { type Component, defineComponent, h, provide } from 'vue';
    import { FluxEditableTableInjectionKey } from '~flux/components/data';
    import FluxDataTable from './FluxDataTable.vue';

    // Typed as the data table itself, so its generic props, models, events and slots
    // hold here as well. Everything passes on untouched through attrs and slots, which
    // keeps the row-click listener check of the data table working.
    export default defineComponent({
        name: 'FluxEditableDataTable',
        inheritAttrs: false,
        setup(_, {attrs, slots}) {
            provide(FluxEditableTableInjectionKey, true);

            return () => h(FluxDataTable as unknown as Component, attrs, slots);
        }
    }) as unknown as typeof FluxDataTable;
</script>
