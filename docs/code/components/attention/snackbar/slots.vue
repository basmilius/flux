<template>
    <FluxSnackbar
        v-if="isVisible"
        :actions="{open: 'Open'}"
        @action="(actionKey, close) => close()"
        @close="isVisible = false">
        <template #icon>
            <FluxAvatar
                fallback-initials="BM"
                :size="30"/>
        </template>

        <template #message>
            <strong>Bas</strong> mentioned you in <strong>Quarterly report</strong>
        </template>
    </FluxSnackbar>

    <FluxPrimaryButton
        label="Toggle Snackbar"
        @click="isVisible = !isVisible"/>
</template>

<script
    lang="ts"
    setup>
    import { FluxAvatar, FluxPrimaryButton, FluxSnackbar } from '@flux-ui/components';
    import { ref } from 'vue';

    const isVisible = ref(false);
</script>
