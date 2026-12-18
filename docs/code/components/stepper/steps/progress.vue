<template>
    <FluxPane>
        <FluxPaneBody style="display: flex; flex-direction: column; gap: 24px">
            <FluxStepperSteps
                :amount="4"
                :current="0"/>

            <FluxStepperSteps
                :amount="4"
                :current="2"/>

            <FluxStepperSteps
                :amount="4"
                :current="4"/>
        </FluxPaneBody>
    </FluxPane>
</template>

<script
    setup
    lang="ts">
    import { FluxPane, FluxPaneBody, FluxStepperSteps } from '@flux-ui/components';
</script>
