<template>
    <FluxBadgeStack>
        <FluxBadge
            color="success"
            has-dot
            label="Operational"/>

        <FluxBadge
            color="warning"
            has-dot
            label="Degraded"/>

        <FluxBadge
            color="info"
            has-dot
            label="Maintenance"/>

        <FluxBadge
            color="danger"
            has-dot
            label="Boot failure"/>
    </FluxBadgeStack>
</template>

<script
    lang="ts"
    setup>
    import { FluxBadge, FluxBadgeStack } from '@flux-ui/components';
</script>
