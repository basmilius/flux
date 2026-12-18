<template>
    <FluxPane style="max-width: 390px">
        <FluxPaneBody style="display: flex; flex-direction: column; gap: 9px">
            <FluxFormRangeFader
                label="Primary"
                v-model="primary"/>

            <FluxFormRangeFader
                color="danger"
                label="Danger"
                v-model="danger"/>

            <FluxFormRangeFader
                color="success"
                label="Success"
                v-model="success"/>

            <FluxFormRangeFader
                color="warning"
                label="Warning"
                v-model="warning"/>
        </FluxPaneBody>
    </FluxPane>
</template>

<script
    setup
    lang="ts">
    import { FluxFormRangeFader, FluxPane, FluxPaneBody } from '@flux-ui/components';
    import { ref } from 'vue';

    const primary = ref<[number, number]>([25, 75]);
    const danger = ref<[number, number]>([20, 60]);
    const success = ref<[number, number]>([35, 80]);
    const warning = ref<[number, number]>([10, 55]);
</script>
