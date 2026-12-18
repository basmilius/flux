<template>
    <FluxBadgeStack>
        <FluxBadge
            is-colored
            label="Neutral"/>

        <FluxBadge
            color="primary"
            is-colored
            label="Primary"/>

        <FluxBadge
            color="info"
            is-colored
            label="Info"/>

        <FluxBadge
            color="success"
            is-colored
            label="Success"/>

        <FluxBadge
            color="warning"
            is-colored
            label="Warning"/>

        <FluxBadge
            color="danger"
            is-colored
            label="Danger"/>
    </FluxBadgeStack>
</template>

<script
    lang="ts"
    setup>
    import { FluxBadge, FluxBadgeStack } from '@flux-ui/components';
</script>
