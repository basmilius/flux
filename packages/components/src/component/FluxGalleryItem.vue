<template>
    <div
        :class="$style.galleryItem"
        @mouseenter="isDeleteVisible = true"
        @mouseleave="hideDelete"
        @focusin="isDeleteVisible = true"
        @focusout="hideDelete">
        <FluxFocalPointImage
            :class="$style.galleryItemImage"
            :focal-point="focalPoint"
            :src="src"/>

        <FluxRemove
            v-if="isDeletable"
            :is-hidden="!isDeleteVisible"
            @click="emit('delete')"/>

        <div
            v-if="isPending"
            :class="$style.galleryItemLoader">
            <FluxSpinner :size="24"/>
        </div>
    </div>
</template>

<script
    lang="ts"
    setup>
    import type { FluxFocalPointObject } from '@flux-ui/types';
    import { onMounted, ref } from 'vue';
    import FluxFocalPointImage from './FluxFocalPointImage.vue';
    import FluxRemove from './FluxRemove.vue';
    import FluxSpinner from './FluxSpinner.vue';
    import $style from '~flux/components/css/component/Gallery.module.scss';

    const emit = defineEmits<{
        delete: [];
    }>();

    const {
        focalPoint
    } = defineProps<{
        readonly focalPoint?: FluxFocalPointObject;
        readonly isDeletable?: boolean;
        readonly isPending?: boolean;
        readonly src: string;
    }>();

    // Touch devices cannot hover to reveal the delete button, so it stays visible there.
    const canHover = ref(true);
    const isDeleteVisible = ref(false);

    onMounted(() => {
        canHover.value = matchMedia('(hover: hover)').matches;
        isDeleteVisible.value = !canHover.value;
    });

    function hideDelete(): void {
        if (canHover.value) {
            isDeleteVisible.value = false;
        }
    }
</script>
