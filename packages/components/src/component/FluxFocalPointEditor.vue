<template>
    <FluxPane :style="{'--aspect-ratio': aspectRatio}">
        <FluxFadeTransition mode="out-in">
            <FluxPaneBody
                v-if="isPreviewing"
                key="preview">
                <div :class="$style.focalPointPreview">
                    <div
                        :class="$style.focalPointPreviewImage"
                        :style="{
                            backgroundImage: `url(${src})`,
                            backgroundPosition: `${focalPointX}% ${focalPointY}%`
                        }"/>
                </div>
            </FluxPaneBody>

            <FluxPaneBody
                v-else
                key="editor">
                <div
                    ref="editor"
                    :class="$style.focalPointEditor"
                    role="slider"
                    aria-roledescription="2D slider"
                    :aria-label="translate('flux.focalPoint')"
                    :aria-valuetext="translate('flux.focalPointValue', {x: Math.round(focalPointX), y: Math.round(focalPointY)})"
                    tabindex="0"
                    @pointerdown="onPointerDown"
                    @pointermove="onPointerMove"
                    @pointerup="onPointerUp"
                    @pointercancel="onPointerCancel"
                    @keydown="onKeyDown">
                    <img
                        ref="image"
                        :class="$style.focalPointEditorImage"
                        :src="src"
                        alt=""
                        @load="onImageLoaded"/>

                    <div
                        :class="$style.focalPointEditorArea"
                        :style="{
                            top: `${focalPointY}%`,
                            left: `${focalPointX}%`
                        }"/>
                </div>
            </FluxPaneBody>
        </FluxFadeTransition>

        <FluxPaneFooter>
            <slot name="footer-before"/>

            <FluxSecondaryButton
                :label="translate(isPreviewing ? 'flux.previewClose' : 'flux.preview')"
                @click="onShowPreviewClicked"/>

            <FluxSpacer/>

            <slot name="footer"/>
        </FluxPaneFooter>
    </FluxPane>
</template>

<script
    lang="ts"
    setup>
    import { clamp } from '@basmilius/utils';
    import type { FluxFocalPointObject } from '@flux-ui/types';
    import { computed, nextTick, onMounted, onUnmounted, ref, unref, useTemplateRef, watch } from 'vue';
    import { useTranslate } from '~flux/components/composable/private';
    import { FluxFadeTransition } from '~flux/components/transition';
    import FluxPane from './FluxPane.vue';
    import FluxPaneBody from './FluxPaneBody.vue';
    import FluxPaneFooter from './FluxPaneFooter.vue';
    import FluxSecondaryButton from './FluxSecondaryButton.vue';
    import FluxSpacer from './FluxSpacer.vue';
    import $style from '~flux/components/css/component/FocalPoint.module.scss';

    const modelValue = defineModel<FluxFocalPointObject>({
        required: true
    });

    const {
        src
    } = defineProps<{
        readonly src: string;
    }>();

    const editorRef = useTemplateRef('editor');
    const imageRef = useTemplateRef('image');

    const aspectRatio = ref(1);
    const dragging = ref<FluxFocalPointObject | null>(null);
    const isPreviewing = ref(false);
    const pointerId = ref<number | null>(null);

    const translate = useTranslate();

    const focalPointX = computed(() => (unref(dragging) ?? unref(modelValue)).x);
    const focalPointY = computed(() => (unref(dragging) ?? unref(modelValue)).y);

    watch(() => src, async () => {
        isPreviewing.value = false;
        aspectRatio.value = 1;

        await nextTick();

        const image = unref(imageRef);

        if (image?.complete) {
            updateAspectRatio();
        }
    });

    onMounted(() => {
        window.addEventListener('pointerup', onPointerUp, {passive: true});
        window.addEventListener('pointercancel', onPointerCancel, {passive: true});
        updateAspectRatio();
    });

    onUnmounted(() => {
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerCancel);
    });

    function updateAspectRatio(): void {
        const image = unref(imageRef);

        if (!image || !image.naturalWidth || !image.naturalHeight) {
            return;
        }

        aspectRatio.value = image.naturalWidth / image.naturalHeight;
    }

    function onImageLoaded(): void {
        updateAspectRatio();
    }

    function onPointerDown(evt: PointerEvent): void {
        const editor = unref(editorRef);

        pointerId.value = evt.pointerId;
        editor?.setPointerCapture?.(evt.pointerId);
        dragging.value = {x: 0, y: 0};
        onPointerMove(evt);
    }

    function onPointerMove(evt: PointerEvent): void {
        const image = unref(imageRef);

        if (!image || !dragging.value) {
            return;
        }

        const {top, left, width, height} = image.getBoundingClientRect();
        const {clientX, clientY} = evt;

        dragging.value = {
            x: clamp((clientX - left) / width, 0, 1) * 100,
            y: clamp((clientY - top) / height, 0, 1) * 100
        };
    }

    function onPointerUp(): void {
        const editor = unref(editorRef);

        if (pointerId.value !== null) {
            editor?.releasePointerCapture?.(pointerId.value);
            pointerId.value = null;
        }

        if (!dragging.value) {
            return;
        }

        modelValue.value = dragging.value;
        dragging.value = null;
    }

    // A cancelled drag (OS interruption, second touch point, context menu) never fires
    // pointerup; discard the in-progress value so the editor keeps following the model.
    function onPointerCancel(): void {
        const editor = unref(editorRef);

        if (pointerId.value !== null) {
            editor?.releasePointerCapture?.(pointerId.value);
            pointerId.value = null;
        }

        dragging.value = null;
    }

    function onKeyDown(evt: KeyboardEvent): void {
        const step = evt.shiftKey ? 10 : 1;
        let {x, y} = unref(modelValue);

        switch (evt.key) {
            case 'ArrowLeft':
                x -= step;
                break;

            case 'ArrowRight':
                x += step;
                break;

            case 'ArrowUp':
                y -= step;
                break;

            case 'ArrowDown':
                y += step;
                break;

            case 'Home':
                x = 0;
                y = 0;
                break;

            case 'End':
                x = 100;
                y = 100;
                break;

            default:
                return;
        }

        evt.preventDefault();

        modelValue.value = {
            x: clamp(x, 0, 100),
            y: clamp(y, 0, 100)
        };
    }

    function onShowPreviewClicked(): void {
        isPreviewing.value = !isPreviewing.value;
    }
</script>
