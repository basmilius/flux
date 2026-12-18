<template>
    <FluxPane style="width: 320px">
        <FluxMenu>
            <FluxMenuGroup>
                <FluxMenuFlyout
                    icon="align-left"
                    label="Align">
                    <FluxMenu>
                        <FluxMenuGroup>
                            <FluxMenuItem
                                icon-leading="align-left"
                                label="Left"/>

                            <FluxMenuItem
                                icon-leading="align-center"
                                label="Center"/>

                            <FluxMenuItem
                                icon-leading="align-right"
                                label="Right"/>

                            <FluxMenuItem
                                icon-leading="align-justify"
                                label="Justify"/>
                        </FluxMenuGroup>
                    </FluxMenu>
                </FluxMenuFlyout>

                <FluxMenuFlyout
                    icon="list-ul"
                    label="List">
                    <FluxMenu>
                        <FluxMenuGroup>
                            <FluxMenuItem
                                icon-leading="list-ul"
                                label="Bulleted"/>

                            <FluxMenuItem
                                icon-leading="list-ol"
                                label="Numbered"/>
                        </FluxMenuGroup>
                    </FluxMenu>
                </FluxMenuFlyout>

                <FluxMenuFlyout
                    icon="indent"
                    label="Indentation">
                    <FluxMenu>
                        <FluxMenuGroup>
                            <FluxMenuItem
                                icon-leading="indent"
                                label="Increase"/>

                            <FluxMenuItem
                                icon-leading="outdent"
                                label="Decrease"/>
                        </FluxMenuGroup>
                    </FluxMenu>
                </FluxMenuFlyout>

                <FluxMenuFlyout
                    icon="image"
                    label="Insert">
                    <FluxMenu>
                        <FluxMenuGroup>
                            <FluxMenuItem
                                icon-leading="image"
                                label="Image"/>

                            <FluxMenuItem
                                icon-leading="play"
                                label="Video"/>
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
