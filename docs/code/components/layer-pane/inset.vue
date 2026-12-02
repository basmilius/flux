<template>
    <FluxLayerPane is-inset>
        <FluxPaneHeader
            icon="file-lines"
            title="Advertisement"/>

        <FluxPane>
            <FluxPaneBody>
                <FluxForm>
                    <FluxFormField label="Position">
                        <FluxFormInput v-model="position"/>
                    </FluxFormField>

                    <FluxFormField
                        is-optional
                        label="Requirements">
                        <FluxFormTextArea v-model="requirements"/>
                    </FluxFormField>
                </FluxForm>
            </FluxPaneBody>
        </FluxPane>
    </FluxLayerPane>
</template>

<script
    lang="ts"
    setup>
    import { FluxForm, FluxFormField, FluxFormInput, FluxFormTextArea, FluxLayerPane, FluxPane, FluxPaneBody, FluxPaneHeader } from '@flux-ui/components';
    import { ref } from 'vue';

    const position = ref('Teaching assistant');
    const requirements = ref('');
</script>
