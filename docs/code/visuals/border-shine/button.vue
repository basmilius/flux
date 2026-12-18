<template>
    <FluxVisualBorderShine
        :colors="['transparent', 'transparent', 'transparent', '#10b981', 'transparent', 'transparent', 'transparent']"
        :duration="3000"
        :width="1">
        <FluxSecondaryButton
            icon-leading="circle-arrow-up"
            label="Upgrade now"/>
    </FluxVisualBorderShine>
</template>

<script
    lang="ts"
    setup>
    import { FluxSecondaryButton } from '@flux-ui/components';
    import { FluxVisualBorderShine } from '@flux-ui/visuals';
</script>
