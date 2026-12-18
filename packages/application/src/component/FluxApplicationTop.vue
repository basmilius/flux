<template>
    <header :class="isScrolled ? $style.applicationTopScrolled : $style.applicationTop">
        <div :class="$style.applicationTopBar">
            <FluxApplicationMenuToggle :class="!isDesktopMenuToggleVisible && $style.applicationTopMenuToggleHidden"/>

            <slot name="start"/>

            <FluxFadeTransition>
                <FluxIcon
                    v-if="icon"
                    :key="icon"
                    :name="icon"/>
            </FluxFadeTransition>

            <FluxFadeTransition>
                <span
                    v-if="title"
                    :key="title"
                    :class="$style.applicationTopBarTitle">
                    {{ title }}
                </span>
            </FluxFadeTransition>

            <FluxSpacer/>

            <slot name="end"/>
        </div>

        <FluxRouteTransition>
            <div
                v-if="slots.tabs"
                :class="clsx(
                    layout === 'default' && $style.applicationTopTabsDefault,
                    layout === 'dashboard' && $style.applicationTopTabsDashboard,
                    layout === 'full' && $style.applicationTopTabsFull,
                    layout === 'medium' && $style.applicationTopTabsMedium,
                    layout === 'narrow' && $style.applicationTopTabsNarrow
                )">
                <FluxTabBar>
                    <slot name="tabs"/>
                </FluxTabBar>
            </div>

            <div v-else/>
        </FluxRouteTransition>
    </header>
</template>

<script
    lang="ts"
    setup>
    import { useScrollPosition } from '@basmilius/common';
    import { FluxFadeTransition, FluxIcon, FluxRouteTransition, FluxSpacer, FluxTabBar } from '@flux-ui/components';
    import type { FluxIconName } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import { computed, type VNode } from 'vue';
    import { useApplicationInjection } from '../composable';
    import FluxApplicationMenuToggle from './FluxApplicationMenuToggle.vue';
    import $style from '~flux/application/css/component/ApplicationTop.module.scss';

    defineProps<{
        readonly icon?: FluxIconName;
        readonly title?: string;
    }>();

    const slots = defineSlots<{
        end?(): VNode;
        start?(): VNode;
        tabs?(): VNode;
    }>();

    const {isDesktopMenuToggleVisible, layout} = useApplicationInjection();
    const {y} = useScrollPosition();

    const isScrolled = computed(() => y.value > 1);
</script>
