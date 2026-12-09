<template>
    <FluxPrimaryButton
        label="Show Snackbar"
        @click="show()"/>
</template>

<script
    lang="ts"
    setup>
    import { FluxAvatar, FluxPrimaryButton, showSnackbar } from '@flux-ui/components';
    import { h } from 'vue';

    function show(): void {
        showSnackbar({
            actions: {open: 'Open'},
            renderIcon: () => h(FluxAvatar, {fallbackInitials: 'BM', size: 30}),
            renderMessage: () => [h('strong', 'Bas'), ' mentioned you in ', h('strong', 'Quarterly report')],
            onAction(actionKey, close): void {
                close();

                showSnackbar({
                    icon: 'circle-check',
                    message: `You clicked ${actionKey}.`
                });
            }
        });
    }
</script>
