<template>
    <FluxFlex
        align="baseline"
        :gap="9">
        <FluxText
            size="display"
            is-tabular
            :weight="600">8,412</FluxText>

        <FluxText
            color="muted"
            is-tabular>67.4%</FluxText>
    </FluxFlex>
</template>

<script
    lang="ts"
    setup>
    import { FluxFlex, FluxText } from '@flux-ui/components';
</script>
