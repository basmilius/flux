<template>
    <FluxLayerPane
        :class="isExpanded ? $style.expandablePaneOpened : $style.expandablePane"
        :color="color">
        <slot
            v-bind="{contentId, headerId, subtitle, title, isExpanded, close, open, toggle}"
            name="header">
            <FluxPressable
                :class="$style.expandablePaneHeader"
                :id="headerId"
                component-type="button"
                :aria-controls="contentId"
                :aria-expanded="isExpanded"
                @click="toggle">
                <slot name="before"/>

                <FluxIcon
                    v-if="icon"
                    :class="$style.expandablePaneHeaderIcon"
                    :size="18"
                    :name="icon"/>

                <div
                    v-if="title || subtitle"
                    :class="$style.expandablePaneHeaderCaption">
                    <strong v-if="title">
                        {{ title }}
                    </strong>

                    <span v-if="subtitle">
                        {{ subtitle }}
                    </span>
                </div>

                <FluxIcon
                    :class="$style.expandablePaneHeaderChevron"
                    :size="18"
                    name="angle-right"/>
            </FluxPressable>
        </slot>

        <FluxAutoHeightTransition>
            <FluxPane
                v-if="isExpanded"
                :class="$style.expandablePaneBody"
                :id="contentId"
                role="region"
                :aria-labelledby="headerId">
                <slot
                    v-bind="{contentId, headerId, subtitle, title, close}"
                    name="body">
                    <FluxPaneBody>
                        <slot v-bind="{subtitle, title, close}"/>
                    </FluxPaneBody>
                </slot>
            </FluxPane>
        </FluxAutoHeightTransition>
    </FluxLayerPane>
</template>

<script
    lang="ts"
    setup>
    import type { FluxColor, FluxIconName } from '@flux-ui/types';
    import { getCurrentInstance, onUnmounted, useId, type VNode, watch } from 'vue';
    import { useExpandableGroupInjection } from '~flux/components/composable';
    import { FluxAutoHeightTransition } from '~flux/components/transition';
    import FluxIcon from './FluxIcon.vue';
    import FluxLayerPane from './FluxLayerPane.vue';
    import FluxPane from './FluxPane.vue';
    import FluxPaneBody from './FluxPaneBody.vue';
    import FluxPressable from './FluxPressable.vue';
    import $style from '~flux/components/css/component/Expandable.module.scss';

    const isExpanded = defineModel<boolean>('isExpanded', {default: false});

    defineProps<{
        readonly color?: FluxColor;
        readonly icon?: FluxIconName;
        readonly subtitle?: string;
        readonly title?: string;
    }>();

    defineSlots<{
        before(): VNode[];

        body(props: {
            readonly contentId: string;
            readonly headerId: string;
            readonly subtitle?: string;
            readonly title?: string;
            close(): void;
        }): VNode[];

        default(props: {
            readonly subtitle?: string;
            readonly title?: string;
            close(): void;
        }): VNode[];

        header(props: {
            readonly contentId: string;
            readonly headerId: string;
            readonly subtitle?: string;
            readonly title?: string;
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
