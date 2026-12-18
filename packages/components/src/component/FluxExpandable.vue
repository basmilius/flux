<template>
    <div :class="isExpanded ? $style.expandableOpened : $style.expandable">
        <slot
            v-bind="{contentId, headerId, label, isExpanded, close, open, toggle}"
            name="header">
            <button
                :class="$style.expandableHeader"
                :id="headerId"
                type="button"
                :aria-controls="contentId"
                :aria-expanded="isExpanded"
                @click="toggle">
                <FluxFadeTransition>
                    <FluxIcon
                        v-if="icon"
                        :key="icon"
                        :name="icon"/>
                </FluxFadeTransition>

                <span>{{ label }}</span>

                <FluxFadeTransition>
                    <FluxIcon
                        :key="expandIcon"
                        :name="expandIcon"
                        :size="16"/>
                </FluxFadeTransition>
            </button>
        </slot>

        <FluxAutoHeightTransition>
            <div
                v-if="isExpanded"
                :class="$style.expandableBody"
                :id="contentId"
                role="region"
                :aria-labelledby="headerId">
                <slot
                    v-bind="{contentId, headerId, label, close}"
                    name="body">
                    <div :class="$style.expandableContent">
                        <slot v-bind="{contentId, headerId, label, close}"/>
                    </div>
                </slot>
            </div>
        </FluxAutoHeightTransition>
    </div>
</template>

<script
    lang="ts"
    setup>
    import type { FluxIconName } from '@flux-ui/types';
    import { computed, getCurrentInstance, onUnmounted, unref, useId, type VNode, watch } from 'vue';
    import { useExpandableGroupInjection } from '~flux/components/composable';
    import { FluxAutoHeightTransition, FluxFadeTransition } from '~flux/components/transition';
    import FluxIcon from './FluxIcon.vue';
    import $style from '~flux/components/css/component/Expandable.module.scss';

    const isExpanded = defineModel<boolean>('isExpanded', {default: false});

    defineProps<{
        readonly icon?: FluxIconName;
        readonly label?: string;
    }>();

    defineSlots<{
        body(props: {
            readonly contentId: string;
            readonly headerId: string;
            readonly label?: string;
            close(): void;
        }): VNode[];

        default(props: {
            readonly label?: string;
            close(): void;
        }): VNode[];

        header(props: {
            readonly contentId: string;
            readonly headerId: string;
            readonly label?: string;
            readonly isExpanded: boolean;
            close(): void;
            open(): void;
            toggle(): void;
        }): VNode[];
    }>();

    const componentId = useId();
    const contentId = useId();
    const headerId = useId();
    const instance = getCurrentInstance()!;

    let isClosingOthers = false;

    const {closeAll, register, unregister} = useExpandableGroupInjection();

    const expandIcon = computed<FluxIconName>(() => unref(isExpanded) ? 'minus' : 'plus');

    watch(isExpanded, expanded => {
        if (!expanded) {
            return;
        }

        isClosingOthers = true;
        closeAll?.();
        isClosingOthers = false;
    }, {immediate: true});

    onUnmounted(() => unregister?.(componentId));

    function close(): void {
        if (isClosingOthers || !isExpanded.value) {
            return;
        }

        isExpanded.value = false;
    }

    function open(): void {
        isExpanded.value = true;
    }

    function toggle(): void {
        if (isExpanded.value) {
            close();
        } else {
            open();
        }
    }

    defineExpose({
        contentId,
        headerId,
        isExpanded,
        close,
        open,
        toggle
    });

    // Registers during setup, after the expose, so the group can open the first
    // item on the server as well; onBeforeMount does not run during SSR.
    register?.(componentId, instance);
</script>
