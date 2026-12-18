<template>
    <Preview>
        <FluxPane style="width: 540px">
            <FluxEditableTable>
                <template #header>
                    <FluxTableRow>
                        <FluxTableHeader :min-width="180">Session</FluxTableHeader>
                        <FluxTableHeader :width="140">Starts</FluxTableHeader>

                        <FluxTableHeader
                            align="center"
                            :width="90">
                            Public
                        </FluxTableHeader>
                    </FluxTableRow>
                </template>

                <FluxTableRow
                    v-for="session of sessions"
                    :key="session.id">
                    <FluxTableCell :error="session.name.trim() === '' ? 'Enter a name.' : null">
                        <FluxFormInput
                            v-model="session.name"
                            placeholder="Untitled session"/>
                    </FluxTableCell>

                    <FluxTableCell>
                        <FluxFormTimeInput
                            v-model="session.startsAt"
                            :step="15"/>
                    </FluxTableCell>

                    <FluxTableCell>
                        <FluxToggle v-model="session.isPublic"/>
                    </FluxTableCell>
                </FluxTableRow>
            </FluxEditableTable>
        </FluxPane>
    </Preview>
</template>

<script
    setup
    lang="ts">
    import { FluxEditableTable, FluxFormInput, FluxFormTimeInput, FluxPane, FluxTableCell, FluxTableHeader, FluxTableRow, FluxToggle } from '@flux-ui/components';
    import { ref } from 'vue';

    type Session = {
        readonly id: number;
        name: string;
        startsAt: string | null;
        isPublic: boolean;
    };

    const sessions = ref<Session[]>([
        {id: 1, name: 'Opening keynote', startsAt: '09:00', isPublic: true},
        {id: 2, name: 'Hands-on workshop', startsAt: '11:00', isPublic: false},
        {id: 3, name: '', startsAt: '14:30', isPublic: true}
    ]);
</script>
