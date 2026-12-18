<template>
    <Preview>
        <FluxFocalPointEditor
            v-model="focalPoint"
            src="/assets/demo/image-2.jpg">
            <template #footer-before>
                <FluxSecondaryButton icon-leading="question"/>
            </template>

            <template #footer>
                <FluxPrimaryButton
                    icon-leading="circle-check"
                    label="Save"/>
            </template>
        </FluxFocalPointEditor>
    </Preview>
</template>

<script
    lang="ts"
    setup>
    import { FluxFocalPointEditor, FluxPrimaryButton, FluxSecondaryButton } from '@flux-ui/components';
    import type { FluxFocalPointObject } from '@flux-ui/types';
    import { ref } from 'vue';

    const focalPoint = ref<FluxFocalPointObject>({x: 75, y: 50});
</script>
