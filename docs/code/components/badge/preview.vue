<template>
    <Preview>
        <FluxBadgeStack>
            <FluxBadge label="Help wanted"/>

            <FluxBadge
                color="danger"
                has-dot
                label="Attention"/>

            <FluxBadge
                color="success"
                icon="circle-check"
                label="Completed"/>

            <FluxBadge
                color="primary"
                is-colored
                label="Featured"/>

            <FluxBadge
                is-loading
                label="Running"/>
        </FluxBadgeStack>
    </Preview>
</template>

<script
    lang="ts"
    setup>
    import { FluxBadge, FluxBadgeStack } from '@flux-ui/components';
</script>
