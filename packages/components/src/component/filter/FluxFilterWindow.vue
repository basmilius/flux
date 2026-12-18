<template>
    <div
        ref="root"
        v-height-transition
        :class="$style.filter">
        <FluxWindow ref="window">
            <template #default="{navigate}">
                <FluxMenu is-persistent>
                    <FilterMenuRenderer
                        :menu-items="menuItems"
                        :navigate="to => onNavigate(navigate, to)"/>
                </FluxMenu>
            </template>

            <template
                v-for="(filter, name) of filters"
                #[name]>
                <FluxMenu is-persistent>
                    <FluxMenuGroup
                        :class="$style.filterHeader"
                        is-horizontal>
                        <FluxMenuItem
                            :class="$style.filterBack"
                            :label="translate('flux.back')"
                            icon-leading="angle-left"
                            @click="back()"/>

                        <FluxMenuItem
                            v-if="canReset(name)"
                            :class="$style.filterAction"
                            :aria-label="translate('flux.filterReset')"
                            icon-leading="rotate-left"
                            @click="reset(name)"/>

                        <FluxMenuItem
                            :class="$style.filterAction"
                            :aria-label="translate('flux.filterRemove')"
                            icon-leading="trash"
                            is-destructive
                            @click="clear(name)"/>
                    </FluxMenuGroup>

                    <VNodeRenderer :vnode="filter"/>
                </FluxMenu>
            </template>
        </FluxWindow>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { getFocusableElement, vHeightTransition } from '@flux-ui/internals';
    import type { FluxFilterDefinition } from '@flux-ui/types';
    import { nextTick, unref, useTemplateRef, type VNode } from 'vue';
    import { useFilterInjection } from '~flux/components/composable';
    import { useTranslate } from '~flux/components/composable/private';
    import { isResettable } from '~flux/components/util';
    import FluxMenu from '../menu/FluxMenu.vue';
    import FluxMenuGroup from '../menu/FluxMenuGroup.vue';
    import FluxMenuItem from '../menu/FluxMenuItem.vue';
    import FluxWindow from '../FluxWindow.vue';
    import { FilterMenuRenderer, VNodeRenderer } from '../primitive';
    import $style from '~flux/components/css/component/Filter.module.scss';

    defineProps<{
        readonly filters: Record<string, VNode>;
        readonly menuItems: (FluxFilterDefinition | VNode)[][];
    }>();

    const rootRef = useTemplateRef<HTMLDivElement>('root');
    const windowRef = useTemplateRef<{ back(to: string): void; }>('window');

    const {clear: clearFilter, getDefinition, getValue, reset: resetFilter} = useFilterInjection();

    const translate = useTranslate();

    async function focusPanel(): Promise<void> {
        await nextTick();

        const root = unref(rootRef);

        if (!root) {
            return;
        }

        getFocusableElement(root, 1, undefined)?.focus();
    }

    function onNavigate(navigate: (to: string) => void, to: string): void {
        navigate(to);
        focusPanel();
    }

    function back(): void {
        unref(windowRef)?.back('default');
        focusPanel();
    }

    function clear(name: string): void {
        back();
        clearFilter(name);
    }

    function reset(name: string): void {
        back();
        resetFilter(name);
    }

    function canReset(name: string): boolean {
        return isResettable(getDefinition(name), getValue(name));
    }
</script>
