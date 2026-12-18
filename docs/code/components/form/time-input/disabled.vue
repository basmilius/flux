<template>
    <FluxPane style="max-width: 390px">
        <FluxForm>
            <FluxPaneBody>
                <FluxFormField label="Doors open">
                    <FluxFormTimeInput
                        v-model="value"
                        disabled/>
                </FluxFormField>

                <FluxFormField label="Doors close">
                    <FluxFormTimeInput
                        v-model="closes"
                        is-readonly/>
                </FluxFormField>
            </FluxPaneBody>
        </FluxForm>
    </FluxPane>
</template>

<script
    lang="ts"
    setup>
    import { FluxForm, FluxFormField, FluxFormTimeInput, FluxPane, FluxPaneBody } from '@flux-ui/components';
    import { ref } from 'vue';

    const value = ref<string | null>('19:30');
    const closes = ref<string | null>('23:00');
</script>
