<template>
    <FluxSpinner
        v-if="isLoading"
        data-flow-anchor
        :class="$style.flowIconSpinner"
        :data-color="color"/>

    <FluxBoxedIcon
        v-else
        data-flow-anchor
        is-rounded
        :color="color"
        :name="name"
        :size="30"/>
</template>

<script
    lang="ts"
    setup>
    import { FluxBoxedIcon, FluxSpinner } from '@flux-ui/components';
    import type { FluxColor, FluxIconName } from '@flux-ui/types';
    import $style from '~flux/flow/css/component/FlowIcon.module.scss';

    defineProps<{
        readonly color?: FluxColor;
        readonly name: FluxIconName;
        readonly isLoading?: boolean;
    }>();
</script>
