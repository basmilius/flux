<template>
    <FluxPane style="width: 300px">
        <FluxMenu>
            <FluxMenuGroup>
                <FluxMenuItem
                    icon-leading="pen"
                    label="Edit"/>

                <FluxMenuFlyout
                    icon="arrow-up-from-square"
                    label="Share">
                    <FluxMenu>
                        <FluxMenuGroup>
                            <FluxMenuItem
                                icon-leading="paper-plane"
                                label="Email"/>

                            <FluxMenuFlyout
                                icon="users"
                                label="Social">
                                <FluxMenu>
                                    <FluxMenuGroup>
                                        <FluxMenuItem label="Mastodon"/>

                                        <FluxMenuItem label="Bluesky"/>

                                        <FluxMenuItem label="LinkedIn"/>
                                    </FluxMenuGroup>
                                </FluxMenu>
                            </FluxMenuFlyout>

                            <FluxMenuItem
                                icon-leading="copy"
                                label="Copy link"/>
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
