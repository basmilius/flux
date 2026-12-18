<template>
    <FluxPane style="max-width: 390px">
        <FluxForm>
            <FluxPaneBody>
                <FluxFormField
                    hint="Between 09:00 and 17:00, every quarter of an hour."
                    label="Pickup time">
                    <FluxFormTimeInput
                        v-model="value"
                        max="17:00"
                        min="09:00"
                        :step="15"/>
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

    const value = ref<string | null>('10:15');
</script>
