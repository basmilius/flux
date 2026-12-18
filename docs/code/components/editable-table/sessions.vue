<template>
    <FluxPane>
        <FluxEditableTable @move="move">
            <template #header>
                <FluxTableRow>
                    <FluxTableHeader :width="48"/>
                    <FluxTableHeader :min-width="180">Name</FluxTableHeader>
                    <FluxTableHeader :min-width="180">Room</FluxTableHeader>
                    <FluxTableHeader :width="180">Date</FluxTableHeader>
                    <FluxTableHeader :width="140">Starts</FluxTableHeader>
                    <FluxTableHeader :width="120">Seats</FluxTableHeader>

                    <FluxTableHeader
                        align="center"
                        :width="90">
                        Public
                    </FluxTableHeader>

                    <FluxTableHeader
                        align="center"
                        :width="100">
                        Featured
                    </FluxTableHeader>

                    <FluxTableHeader :width="54"/>
                </FluxTableRow>
            </template>

            <FluxTableRow
                v-for="(session, index) of sessions"
                :key="session.id"
                :drag-id="session.id">
                <FluxTableCell>
                    <FluxTableDragHandle/>
                </FluxTableCell>

                <FluxTableCell :error="session.name.trim() === '' ? 'Enter a name.' : null">
                    <FluxFormInput
                        v-model="session.name"
                        placeholder="Untitled session"/>
                </FluxTableCell>

                <FluxTableCell>
                    <FluxFormSelect
                        v-model="session.room"
                        :options="rooms"/>
                </FluxTableCell>

                <FluxTableCell>
                    <FluxFormDateInput v-model="session.date"/>
                </FluxTableCell>

                <FluxTableCell>
                    <FluxFormTimeInput
                        v-model="session.startsAt"
                        :step="15"/>
                </FluxTableCell>

                <FluxTableCell>
                    <FluxFormNumberInput
                        v-model="session.seats"
                        :min="1"/>
                </FluxTableCell>

                <FluxTableCell>
                    <FluxToggle v-model="session.isPublic"/>
                </FluxTableCell>

                <FluxTableCell>
                    <FluxFormRadio
                        v-model="featuredId"
                        name="featured-session"
                        :value="session.id"/>
                </FluxTableCell>

                <FluxTableCell>
                    <FluxTableActions>
                        <FluxAction
                            :aria-label="`Remove ${session.name || 'session'}`"
                            icon="trash"
                            is-destructive
                            @click="sessions.splice(index, 1)"/>
                    </FluxTableActions>
                </FluxTableCell>
            </FluxTableRow>
        </FluxEditableTable>
    </FluxPane>
</template>

<script
    setup
    lang="ts">
    import { FluxAction, FluxEditableTable, FluxFormDateInput, FluxFormInput, FluxFormNumberInput, FluxFormRadio, FluxFormSelect, FluxFormTimeInput, FluxPane, FluxTableActions, FluxTableCell, FluxTableDragHandle, FluxTableHeader, FluxTableRow, FluxToggle } from '@flux-ui/components';
    import type { FluxTableMoveEvent } from '@flux-ui/types';
    import { DateTime } from 'luxon';
    import { ref } from 'vue';

    type Session = {
        readonly id: string;
        name: string;
        room: string;
        date: DateTime | null;
        startsAt: string | null;
        seats: number | null;
        isPublic: boolean;
    };

    const rooms = [
        {label: 'Main hall', value: 'hall', color: 'primary'},
        {label: 'Workshop room', value: 'workshop', color: 'success'},
        {label: 'Studio', value: 'studio', color: 'warning'}
    ];

    const today = DateTime.now().startOf('day');

    const sessions = ref<Session[]>([
        {id: 'keynote', name: 'Opening keynote', room: 'hall', date: today, startsAt: '09:00', seats: 300, isPublic: true},
        {id: 'workshop', name: 'Hands-on workshop', room: 'workshop', date: today, startsAt: '11:00', seats: 24, isPublic: false},
        {id: 'panel', name: '', room: 'studio', date: today.plus({days: 1}), startsAt: '14:30', seats: 60, isPublic: true}
    ]);

    const featuredId = ref<string>('keynote');

    function move({rowId, beforeRowId}: FluxTableMoveEvent): void {
        const next = sessions.value.filter(session => session.id !== rowId);
        const moved = sessions.value.find(session => session.id === rowId)!;
        const index = beforeRowId === undefined ? next.length : next.findIndex(session => session.id === beforeRowId);

        next.splice(index, 0, moved);
        sessions.value = next;
    }
</script>
