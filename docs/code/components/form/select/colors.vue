<template>
    <FluxPane style="max-width: 390px">
        <FluxPaneBody>
            <FluxFormSelect
                v-model="selectedValue"
                :options="options"
                is-multiple
                placeholder="Select labels..."/>
        </FluxPaneBody>
    </FluxPane>
</template>

<script
    setup
    lang="ts">
    import { FluxFormSelect, FluxPane, FluxPaneBody } from '@flux-ui/components';
    import { ref } from 'vue';

    // A color can be a FluxColor name or any CSS color.
    const options = [
        { label: 'Bug', value: 'bug', color: 'danger' },
        { label: 'Feature', value: 'feature', color: 'primary' },
        { label: 'Documentation', value: 'docs', color: 'info' },
        { label: 'Design', value: 'design', color: '#ec4899' },
        { label: 'Performance', value: 'performance', color: '#14b8a6' }
    ];

    const selectedValue = ref(['bug', 'design']);
</script>
