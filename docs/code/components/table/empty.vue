<template>
    <FluxPane>
        <FluxTable style="min-height: 270px">
            <template #header>
                <FluxTableRow>
                    <FluxTableHeader :width="96">Time</FluxTableHeader>
                    <FluxTableHeader :min-width="180">Guest</FluxTableHeader>

                    <FluxTableHeader
                        align="end"
                        is-shrinking>
                        Party
                    </FluxTableHeader>
                </FluxTableRow>
            </template>

            <template #empty>
                <FluxFlex
                    align="center"
                    direction="vertical"
                    :gap="9"
                    justify="center"
                    style="padding: 45px 15px">
                    <FluxIcon
                        name="users"
                        :size="24"/>
                    <span>No bookings today.</span>
                </FluxFlex>
            </template>
        </FluxTable>
    </FluxPane>
</template>

<script
    setup
    lang="ts">
    import { FluxFlex, FluxIcon, FluxPane, FluxTable, FluxTableHeader, FluxTableRow } from '@flux-ui/components';
</script>
