<template>
    <FluxPane style="max-width: 390px">
        <FluxPaneBody style="display: flex; flex-direction: column; gap: 9px">
            <FluxFormFader
                label="Primary"
                v-model="primary"/>

            <FluxFormFader
                color="danger"
                label="Danger"
                v-model="danger"/>

            <FluxFormFader
                color="success"
                label="Success"
                v-model="success"/>

            <FluxFormFader
                color="warning"
                label="Warning"
                v-model="warning"/>
        </FluxPaneBody>
    </FluxPane>
</template>

<script
    setup
    lang="ts">
    import { FluxFormFader, FluxPane, FluxPaneBody } from '@flux-ui/components';
    import { ref } from 'vue';

    const primary = ref(70);
    const danger = ref(85);
    const success = ref(60);
    const warning = ref(45);
</script>
