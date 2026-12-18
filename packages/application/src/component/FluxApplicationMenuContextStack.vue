<template>
    <TransitionGroup
        :enter-active-class="$style.applicationMenuPanelEnterActive"
        :enter-from-class="$style.applicationMenuPanelEnterFrom"
        :leave-active-class="$style.applicationMenuPanelLeaveActive"
        :leave-to-class="$style.applicationMenuPanelLeaveTo">
        <FluxMenu
            v-for="(match, index) in matches"
            :key="match.record.path"
            :class="$style.applicationMenuPanel"
            :inert="index + 1 === viewIndex ? undefined : true">
            <ScopedRouterView
                :depth="match.depth"
                :view-name="name"/>
        </FluxMenu>
    </TransitionGroup>
</template>

<script
    lang="ts"
    setup>
    import { FluxMenu } from '@flux-ui/components';
    import { computed, defineComponent, h, provide, toRef, type VNode } from 'vue';
    import { RouterView, viewDepthKey } from 'vue-router';
    import { useApplicationMenu } from '../composable';
    import { useNamedRoutes } from '../routing';
    import $style from '~flux/application/css/component/ApplicationMenu.module.scss';

    const {
        name = 'menu'
    } = defineProps<{
        readonly name?: string;
    }>();

    const matches = useNamedRoutes(toRef(() => name));
    const {viewIndex} = useApplicationMenu();

    const ScopedRouterView = defineComponent({
        name: 'FluxApplicationMenuScopedRouterView',
        props: {
            depth: {
                type: Number,
                required: true
            },
            viewName: {
                type: String,
                required: true
            }
        },
        setup(props): () => VNode {
            provide(viewDepthKey, computed(() => props.depth));

            return () => h(RouterView, {name: props.viewName});
        }
    });
</script>
