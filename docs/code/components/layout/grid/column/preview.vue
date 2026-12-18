<template>
    <Preview>
        <FluxPane>
            <FluxPaneBody>
                <FluxGrid>
                    <FluxGridColumn
                        class="column-example"
                        :xs="6"/>
                </FluxGrid>
            </FluxPaneBody>
        </FluxPane>
    </Preview>
</template>

<script
    setup
    lang="ts">
    import { FluxGrid, FluxGridColumn, FluxPane, FluxPaneBody } from '@flux-ui/components';
</script>
