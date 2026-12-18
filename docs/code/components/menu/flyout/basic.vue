<template>
    <FluxPane style="width: 300px">
        <FluxMenu>
            <FluxMenuGroup>
                <FluxMenuItem
                    icon-leading="plus"
                    label="New file"/>

                <FluxMenuFlyout
                    icon="arrow-up-from-square"
                    label="Export as">
                    <FluxMenu>
                        <FluxMenuGroup>
                            <FluxMenuItem label="PDF"/>

                            <FluxMenuItem label="PNG"/>

                            <FluxMenuItem label="SVG"/>
                        </FluxMenuGroup>
                    </FluxMenu>
                </FluxMenuFlyout>
            </FluxMenuGroup>
        </FluxMenu>
    </FluxPane>
</template>

<script
    lang="ts"
    setup>
    import { FluxMenu, FluxMenuFlyout, FluxMenuGroup, FluxMenuItem, FluxPane } from '@flux-ui/components';
</script>
