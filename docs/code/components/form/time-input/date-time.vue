<template>
    <FluxPane style="max-width: 390px">
        <FluxForm>
            <FluxPaneBody>
                <FluxFormField label="Reminder at">
                    <FluxFormTimeInput
                        v-model="value"
                        is-date-time/>
                </FluxFormField>

                <FluxText size="small">
                    {{ value?.toLocaleString(DateTime.DATETIME_MED) ?? 'No time set' }}
                </FluxText>
            </FluxPaneBody>
        </FluxForm>
    </FluxPane>
</template>

<script
    lang="ts"
    setup>
    import { FluxForm, FluxFormField, FluxFormTimeInput, FluxPane, FluxPaneBody, FluxText } from '@flux-ui/components';
    import { DateTime } from 'luxon';
    import { ref } from 'vue';

    // A DateTime model keeps its date, also after the input is cleared.
    const value = ref<DateTime | null>(DateTime.fromISO('2026-12-24T18:00'));
</script>
