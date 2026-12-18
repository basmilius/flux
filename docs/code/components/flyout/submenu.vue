<template>
    <FluxFlyout>
        <template #opener="{ open }">
            <FluxSecondaryButton
                icon-trailing="ellipsis-h"
                label="Actions"
                @click="open()"/>
        </template>

        <FluxMenu style="width: 240px">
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
    </FluxFlyout>
</template>

<script
    lang="ts"
    setup>
    import { FluxFlyout, FluxMenu, FluxMenuFlyout, FluxMenuGroup, FluxMenuItem, FluxSecondaryButton } from '@flux-ui/components';
</script>
