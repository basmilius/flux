<template>
    <FluxPane>
        <FluxDescriptionList
            is-separated
            :label-width="171">
            <FluxDescriptionItem label="Position">
                Teaching assistant
            </FluxDescriptionItem>

            <FluxDescriptionItem label="Hours">
                29.3 hours per week

                <FluxTag
                    color="info"
                    label="From request"/>
            </FluxDescriptionItem>

            <FluxDescriptionItem label="Period">
                2 to 18 December 2026
            </FluxDescriptionItem>

            <FluxDescriptionItem label="Education">
                Vocational level 4
            </FluxDescriptionItem>
        </FluxDescriptionList>
    </FluxPane>
</template>

<script
    setup
    lang="ts">
    import { FluxDescriptionItem, FluxDescriptionList, FluxPane, FluxTag } from '@flux-ui/components';
</script>
