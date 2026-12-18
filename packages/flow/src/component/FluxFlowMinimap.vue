<template>
    <FluxFlowPanel
        v-if="!isStatic"
        :offset="offset"
        :position="position">
        <svg
            :class="$style.flowMinimap"
            :width="width"
            :height="height"
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="onPointerUp"
            @pointercancel="onPointerUp">
            <rect
                v-for="node of blocks"
                :key="node.id"
                :class="$style.flowMinimapNode"
                :x="node.x"
                :y="node.y"
                :width="node.width"
                :height="node.height"
                rx="2"/>

            <rect
                v-if="frame"
                :class="$style.flowMinimapFrame"
                :x="frame.x"
                :y="frame.y"
                :width="frame.width"
                :height="frame.height"
                rx="2"/>
        </svg>
    </FluxFlowPanel>
</template>

<script
    lang="ts"
    setup>
    import { computed, shallowRef, watch } from 'vue';
    import { useFlowContext } from '~flux/flow/composable/private';
    import type { FluxFlowPanelPosition, FluxFlowPosition, FluxFlowSize } from '~flux/flow/data';
    import FluxFlowPanel from './FluxFlowPanel.vue';
    import $style from '~flux/flow/css/component/FlowMinimap.module.scss';

    type Block = {
        readonly id: string;
        readonly x: number;
        readonly y: number;
        readonly width: number;
        readonly height: number;
    };

    const {
        height = 120,
        offset,
        padding = 9,
        position,
        width = 180
    } = defineProps<{
        readonly height?: number;
        readonly offset?: number;
        readonly padding?: number;
        readonly position?: FluxFlowPanelPosition;
        readonly width?: number;
    }>();

    const clipSize = shallowRef<FluxFlowSize>({width: 0, height: 0});

    const controller = useFlowContext();

    const isStatic = controller.isStatic;

    const view = computed(() => {
        const bounds = controller.nodeBounds.value;

        if (!bounds) {
            return null;
        }

        const scale = Math.min(
            (width - padding * 2) / Math.max(bounds.maxX - bounds.minX, 1),
            (height - padding * 2) / Math.max(bounds.maxY - bounds.minY, 1)
        );

        return {
            scale,
            x: (width - (bounds.maxX - bounds.minX) * scale) / 2 - bounds.minX * scale,
            y: (height - (bounds.maxY - bounds.minY) * scale) / 2 - bounds.minY * scale
        };
    });

    const blocks = computed<Block[]>(() => {
        const value = view.value;

        if (!value) {
            return [];
        }

        return Array.from(controller.nodes.values(), node => {
            const {x, y} = node.position.value;
            const size = node.size.value;

            return {
                id: node.id,
                x: x * value.scale + value.x,
                y: y * value.scale + value.y,
                width: size.width * value.scale,
                height: size.height * value.scale
            };
        });
    });

    const frame = computed(() => {
        const value = view.value;
        const clip = clipSize.value;

        if (!value || clip.width === 0) {
            return null;
        }

        const {x, y, zoom} = controller.viewport.value;

        return {
            x: (-x / zoom) * value.scale + value.x,
            y: (-y / zoom) * value.scale + value.y,
            width: (clip.width / zoom) * value.scale,
            height: (clip.height / zoom) * value.scale
        };
    });

    watch(controller.clipElement, (element, _, onCleanup) => {
        if (!element) {
            return;
        }

        const observer = new ResizeObserver(([entry]) => {
            clipSize.value = {width: entry.contentRect.width, height: entry.contentRect.height};
        });

        observer.observe(element);
        onCleanup(() => observer.disconnect());
    }, {immediate: true});

    function onPointerDown(event: PointerEvent): void {
        (event.currentTarget as Element).setPointerCapture(event.pointerId);
        controller.setTracking(true);
        centerOn(event);
    }

    function onPointerMove(event: PointerEvent): void {
        if (event.buttons > 0) {
            centerOn(event);
        }
    }

    function onPointerUp(event: PointerEvent): void {
        (event.currentTarget as Element).releasePointerCapture(event.pointerId);
        controller.setTracking(false);
    }

    function centerOn(event: PointerEvent): void {
        const value = view.value;
        const rect = controller.clipElement.value?.getBoundingClientRect();

        if (!value || !rect) {
            return;
        }

        const {zoom} = controller.viewport.value;
        const point = pointOnMap(event, value);

        controller.setViewport({
            x: rect.width / 2 - point.x * zoom,
            y: rect.height / 2 - point.y * zoom,
            zoom
        });
    }

    function pointOnMap(event: PointerEvent, value: { scale: number; x: number; y: number }): FluxFlowPosition {
        const rect = (event.currentTarget as Element).getBoundingClientRect();

        return {
            x: (event.clientX - rect.left - value.x) / value.scale,
            y: (event.clientY - rect.top - value.y) / value.scale
        };
    }
</script>
