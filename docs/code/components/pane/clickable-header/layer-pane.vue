<template>
    <FluxLayerPane style="max-width: 390px">
        <FluxClickablePaneHeader
            type="link"
            icon="folder"
            title="Documents"
            subtitle="24 files"
            href="#"/>

        <FluxPane>
            <FluxPaneBody>
                Open the documents section to manage your files.
            </FluxPaneBody>
        </FluxPane>
    </FluxLayerPane>
</template>

<script
    setup
    lang="ts">
    import { FluxClickablePaneHeader, FluxLayerPane, FluxPane, FluxPaneBody } from '@flux-ui/components';
</script>
