<template>
    <div :class="isInset ? $style.paneMediaInset : $style.paneMediaDefault">
        <img
            v-if="imageSrc"
            :class="$style.paneMediaImage"
            :style="{
                aspectRatio,
                objectPosition: `${focalPointX}% ${focalPointY}%`
            }"
            :src="imageSrc"
            :alt="imageAlt">
    </div>
</template>

<script
    lang="ts"
    setup>
    import type { FluxFocalPointObject } from '@flux-ui/types';
    import { computed } from 'vue';
    import $style from '~flux/components/css/component/Pane.module.scss';

    const {
        imageFocalPoint
    } = defineProps<{
        readonly aspectRatio?: number;
        readonly imageAlt?: string;
        readonly imageFocalPoint?: FluxFocalPointObject;
        readonly imageSrc?: string;
        readonly isInset?: boolean;
    }>();

    const focalPointX = computed(() => imageFocalPoint?.x ?? 50);
    const focalPointY = computed(() => imageFocalPoint?.y ?? 50);
</script>
