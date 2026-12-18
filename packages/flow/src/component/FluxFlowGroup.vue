<template>
    <Teleport
        v-if="backdrop && box"
        :to="backdrop">
        <div
            :class="$style.flowGroup"
            :data-color="color"
            :style="style"/>
    </Teleport>

    <!-- The title goes into the foreground layer, so connectors do not paint over it. -->
    <Teleport
        v-if="foreground && box && title"
        :to="foreground">
        <span
            :class="$style.flowGroupTitle"
            :data-color="color"
            :style="titleStyle">{{ title }}</span>
    </Teleport>
</template>

<script
    lang="ts"
    setup>
    import type { FluxColor } from '@flux-ui/types';
    import { computed, type CSSProperties } from 'vue';
    import { useFlowBox, useFlowContext } from '~flux/flow/composable/private';
    import { boundsOfNodes } from '~flux/flow/util';
    import $style from '~flux/flow/css/component/FlowGroup.module.scss';

    const {
        color,
        nodes,
        padding = 21,
        title
    } = defineProps<{
        readonly color?: FluxColor;
        readonly nodes: readonly string[];
        readonly padding?: number;
        readonly title?: string;
    }>();

    // The 30px height of the title in FlowGroup.module.scss plus 30px before the first node.
    const TITLE_BAND = 60;

    const controller = useFlowContext();

    const backdrop = controller.backdropElement;
    const foreground = controller.foregroundElement;

    const box = computed(() => {
        const bounds = boundsOfNodes(nodes
            .map(id => controller.getNode(id))
            .filter(node => node !== undefined));

        if (!bounds) {
            return null;
        }

        const band = title ? TITLE_BAND : 0;

        return {
            x: bounds.minX - padding,
            y: bounds.minY - padding - band,
            width: bounds.maxX - bounds.minX + padding * 2,
            height: bounds.maxY - bounds.minY + padding * 2 + band
        };
    });

    const {style} = useFlowBox(() => box.value);

    const titleStyle = computed<CSSProperties>(() => ({
        transform: `translate(${(box.value?.x ?? 0) + padding}px, ${(box.value?.y ?? 0) + padding}px)`
    }));
</script>
