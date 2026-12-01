<template>
    <div :class="$style.paneHeader">
        <slot name="before"/>

        <FluxIcon
            v-if="icon"
            :class="$style.paneHeaderIcon"
            :size="18"
            :name="icon"/>

        <div
            v-if="title || subtitle"
            :class="$style.paneHeaderCaption">
            <strong
                v-if="title"
                :class="slots.titleEnd && $style.paneHeaderTitle">
                {{ title }}

                <slot name="titleEnd"/>
            </strong>

            <span v-if="subtitle">
                {{ subtitle }}
            </span>
        </div>

        <slot name="after"/>
    </div>
</template>

<script
    lang="ts"
    setup>
    import type { FluxIconName } from '@flux-ui/types';
    import type { VNode } from 'vue';
    import FluxIcon from './FluxIcon.vue';
    import $style from '~flux/components/css/component/Pane.module.scss';

    defineProps<{
        readonly icon?: FluxIconName;
        readonly subtitle?: string;
        readonly title?: string;
    }>();

    const slots = defineSlots<{
        after(): VNode[];
        before(): VNode[];
        titleEnd?(): VNode[];
    }>();
</script>
