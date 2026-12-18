<template>
    <div
        ref="clip"
        :class="clsx($style.flow, isInteractive && $style.isInteractive, isPanning && $style.isPanning)"
        :style="flowStyle"
        :role="isInteractive ? 'group' : undefined"
        :aria-label="isInteractive ? translate('flux.flow.canvas') : undefined"
        :tabindex="isInteractive ? 0 : undefined"
        @keydown="onKeyDown"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @wheel="onWheel">
        <div
            v-if="background !== 'none'"
            :class="clsx($style.flowBackground, background === 'dots' ? $style.flowBackgroundDots : $style.flowBackgroundGrid)"
            :style="backgroundStyle"/>

        <div
            :class="$style.flowScroll"
            :style="scrollStyle">
            <div
                :class="$style.flowWorld"
                :style="worldStyle">
                <svg
                    aria-hidden="true"
                    :class="$style.flowEdgesHit">
                    <path
                        v-for="edge of hitEdges"
                        :key="edge.id"
                        :class="$edge.flowConnectionHit"
                        :d="edge.spec.path"
                        @pointerenter="hoveredEdge = edge.id"
                        @pointerleave="hoveredEdge = null"/>
                </svg>

                <!-- FluxFlowGroup and FluxFlowLane teleport their rectangle in here, so it renders behind every node. -->
                <div
                    ref="backdrop"
                    :class="$style.flowBackdrop"/>

                <slot/>

                <svg
                    aria-hidden="true"
                    :class="clsx($style.flowEdges, resolvedEdgeLayer === 'under' && $style.isUnder)">
                    <defs>
                        <!-- The default mask region is 120% of the SVG viewport under userSpaceOnUse.
                             An interactive flow pans its world outside that region. -->
                        <mask
                            v-if="labelBoxes.size > 0"
                            :id="`${uid}-labels`"
                            maskUnits="userSpaceOnUse"
                            x="-99999"
                            y="-99999"
                            width="199998"
                            height="199998">
                            <rect
                                x="-99999"
                                y="-99999"
                                width="199998"
                                height="199998"
                                fill="#fff"/>
                            <rect
                                v-for="[id, label] of labelBoxes"
                                :key="id"
                                :x="label.x"
                                :y="label.y"
                                :width="label.width"
                                :height="label.height"
                                :rx="label.height / 2"
                                fill="#000"/>
                        </mask>
                    </defs>

                    <g
                        v-for="edge of drawnEdges"
                        :key="edge.id"
                        :class="clsx($edge.flowConnectionGroup, edge.id === hoveredEdge && $edge.isHovered, !edge.spec.isColored && $edge.isNeutral)"
                        :style="edge.spec.styleVars"
                        :mask="labelBoxes.size > 0 ? `url(#${uid}-labels)` : undefined">
                        <path
                            :class="clsx($edge.flowConnectionLine, edge.spec.isAnimated && $edge.isAnimated, edge.spec.isDashed && $edge.isDashed, edge.spec.isDotted && $edge.isDotted)"
                            :d="edge.spec.path"/>
                        <path
                            v-if="edge.spec.hasProgress"
                            :class="$edge.flowConnectionProgress"
                            :d="edge.spec.path"
                            pathLength="1"/>
                        <path
                            v-if="edge.spec.fromMarkerPath"
                            :class="clsx(MARKER_CLASSES[edge.spec.fromMarkerFill], edge.spec.fromActive && $edge.isActive)"
                            :d="edge.spec.fromMarkerPath"/>
                        <path
                            v-if="edge.spec.toMarkerPath"
                            :class="clsx(MARKER_CLASSES[edge.spec.toMarkerFill], edge.spec.toActive && $edge.isActive)"
                            :d="edge.spec.toMarkerPath"/>
                    </g>
                </svg>

                <!-- FluxFlowGroup teleports its title in here, so it renders above the connectors. -->
                <div
                    ref="foreground"
                    :class="$style.flowForeground"/>

                <div :class="$style.flowEdgeLabels">
                    <FluxBadge
                        v-for="edge of labeledEdges"
                        :key="edge.id"
                        :ref="element => setLabelElement(edge.id, element)"
                        :class="clsx($edge.flowConnectionBadge, !edge.spec.label && $edge.isBare)"
                        :style="{...edge.spec.styleVars, left: `${edge.spec.labelX}px`, top: `${edge.spec.labelY}px`}"
                        :icon="edge.spec.icon"
                        :label="edge.spec.label ?? ''"/>
                </div>
            </div>
        </div>

        <!-- FluxFlowPanel teleports in here. The layer sits outside the world, so it does not pan or zoom. -->
        <div
            ref="overlay"
            :class="$style.flowOverlay"/>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { FluxBadge } from '@flux-ui/components';
    import { clsx } from 'clsx';
    import { computed, type CSSProperties, inject, onBeforeUnmount, onMounted, provide, ref, toRef, useId, useTemplateRef, watch } from 'vue';
    import { toFlowController, useFlowController, useFlowGestures, useFlowKeyboard, useFlowLabels, useTranslate } from '~flux/flow/composable/private';
    import { type FluxFlowDirection, FluxFlowEdgeLayerInjectionKey, type FluxFlowEdgeRecord, type FluxFlowEdgeSpec, FluxFlowInjectionKey, type FluxFlowMarkerFill, type FluxFlowViewport } from '~flux/flow/data';
    import $style from '~flux/flow/css/component/Flow.module.scss';
    import $edge from '~flux/flow/css/component/FlowConnection.module.scss';

    type DrawnEdge = {
        readonly id: number;
        readonly spec: FluxFlowEdgeSpec;
    };

    const viewport = defineModel<FluxFlowViewport>('viewport');

    const {
        align = 'center',
        axis,
        background = 'none',
        isInteractive = false,
        start,
        padding = 0,
        minZoom = 0.4,
        maxZoom = 2,
        zoomStep = 0.2,
        gridSize = 24
    } = defineProps<{
        readonly align?: 'start' | 'center';

        /**
         * The axis connectors leave and enter their nodes on. Without one, every
         * connector uses the axis on which its two nodes are furthest apart.
         * That is wrong when a row of nodes is wider than the gap between two rows.
         */
        readonly axis?: FluxFlowDirection;

        readonly background?: 'dots' | 'grid' | 'none';
        readonly isInteractive?: boolean;
        readonly start?: string;
        readonly padding?: number;
        readonly minZoom?: number;
        readonly maxZoom?: number;
        readonly zoomStep?: number;
        readonly gridSize?: number;
    }>();

    defineSlots<{
        default(): any;
    }>();

    const MARKER_CLASSES: Record<FluxFlowMarkerFill, string> = {
        outline: $edge.flowConnectionMarkerOutline,
        solid: $edge.flowConnectionMarkerSolid,
        stroke: $edge.flowConnectionMarkerStroke
    };

    const uid = useId();
    const clip = useTemplateRef<HTMLElement>('clip');
    const backdrop = useTemplateRef<HTMLElement>('backdrop');
    const foreground = useTemplateRef<HTMLElement>('foreground');
    const overlay = useTemplateRef<HTMLElement>('overlay');
    const isReady = ref(false);
    const hoveredEdge = ref<number | null>(null);

    let initialFrame = 0;

    const translate = useTranslate();

    const controller = useFlowController({
        axis: toRef(() => axis),
        isStatic: toRef(() => !isInteractive),
        minZoom: () => minZoom,
        maxZoom: () => maxZoom,
        zoomStep: () => zoomStep,
        fitPadding: () => padding
    });

    provide(FluxFlowInjectionKey, controller);

    const parentEdgeLayer = inject(FluxFlowEdgeLayerInjectionKey, null);
    const resolvedEdgeLayer = computed(() => parentEdgeLayer?.value ?? 'under');

    provide(FluxFlowEdgeLayerInjectionKey, resolvedEdgeLayer);

    const {isPanning, onPointerDown, onPointerMove, onPointerUp, onWheel} = useFlowGestures({
        clip,
        controller,
        isInteractive: () => isInteractive,
        zoomStep: () => zoomStep
    });

    const {onKeyDown} = useFlowKeyboard({
        controller,
        isInteractive: () => isInteractive
    });

    const edgeList = computed(() => Array.from(controller.edges.values()));

    const {boxes: labelBoxes, setElement: setLabelElement} = useFlowLabels(() => edgeList.value);

    // SVG has no z-index, so the order in the DOM decides which edge is on top.
    const orderedEdges = computed(() => {
        const rank = (edge: FluxFlowEdgeRecord): number => {
            if (edge.id === hoveredEdge.value) {
                return 2;
            }

            return edge.spec.value?.isColored ? 1 : 0;
        };

        return [...edgeList.value].sort((first, second) => rank(first) - rank(second));
    });

    const hitEdges = computed(() => drawable(edgeList.value));
    const drawnEdges = computed(() => drawable(orderedEdges.value));
    const labeledEdges = computed(() => hitEdges.value.filter(edge => edge.spec.label || edge.spec.icon));

    const flowStyle = computed<CSSProperties | undefined>(() => (isInteractive ? {height: '100%'} : undefined));

    const scrollStyle = computed<CSSProperties>(() => (isInteractive
        ? {height: '100%', overflow: 'hidden'}
        : {display: 'flex', justifyContent: 'safe center', overflowX: 'auto', overflowY: 'hidden'}));

    const worldStyle = computed<CSSProperties>(() => {
        if (isInteractive) {
            const {x, y, zoom} = controller.viewport.value;

            return {
                transform: `translate(${x}px, ${y}px) scale(${zoom})`,
                transition: isReady.value && !controller.isTracking.value ? 'transform 210ms var(--swift-out-curve)' : 'none'
            };
        }

        const bounds = controller.bounds.value;

        if (!bounds) {
            return {position: 'relative'};
        }

        return {
            position: 'relative',
            width: `${Math.ceil(bounds.maxX - bounds.minX + padding * 2)}px`,
            height: `${Math.ceil(bounds.maxY - bounds.minY + padding * 2)}px`,
            transform: `translate(${padding - bounds.minX}px, ${padding - bounds.minY}px)`
        };
    });

    const backgroundStyle = computed<CSSProperties>(() => ({
        backgroundSize: `${gridSize}px ${gridSize}px`,
        backgroundPosition: isInteractive
            ? `${controller.viewport.value.x}px ${controller.viewport.value.y}px`
            : '0 0'
    }));

    watch(viewport, value => {
        if (value && !sameViewport(value, controller.viewport.value)) {
            controller.setViewport(value);
        }
    }, {deep: true});

    watch(controller.viewport, value => {
        if (!sameViewport(value, viewport.value)) {
            viewport.value = value;
        }
    });

    onMounted(() => {
        controller.setClipElement(clip.value);
        controller.setBackdropElement(backdrop.value);
        controller.setForegroundElement(foreground.value);
        controller.setOverlayElement(overlay.value);

        if (!isInteractive) {
            return;
        }

        if (viewport.value) {
            controller.setViewport(viewport.value);
            initialFrame = requestAnimationFrame(() => (isReady.value = true));

            return;
        }

        initialFrame = requestAnimationFrame(() => (initialFrame = requestAnimationFrame(() => {
            const startNode = start ? controller.getNode(start) : undefined;
            const rect = clip.value?.getBoundingClientRect();

            if (startNode && rect) {
                const {x, y} = startNode.position.value;
                const {width, height} = startNode.size.value;

                controller.setViewport({
                    x: rect.width / 2 - (x + width / 2),
                    y: rect.height / 2 - (y + height / 2),
                    zoom: 1
                });
            } else {
                const bounds = controller.bounds.value;

                if (bounds) {
                    const spare = rect ? rect.width - (bounds.maxX - bounds.minX) : 0;

                    controller.setViewport({
                        x: (align === 'center' ? Math.max(spare / 2, padding) : padding) - bounds.minX,
                        y: padding - bounds.minY,
                        zoom: 1
                    });
                }
            }

            initialFrame = requestAnimationFrame(() => (isReady.value = true));
        })));
    });

    onBeforeUnmount(() => cancelAnimationFrame(initialFrame));

    function drawable(edges: readonly FluxFlowEdgeRecord[]): DrawnEdge[] {
        return edges.flatMap(edge => (edge.spec.value ? [{id: edge.id, spec: edge.spec.value}] : []));
    }

    function sameViewport(a: FluxFlowViewport | undefined, b: FluxFlowViewport | undefined): boolean {
        if (a === b) {
            return true;
        }

        return !!a && !!b && a.x === b.x && a.y === b.y && a.zoom === b.zoom;
    }

    defineExpose({
        controller: toFlowController(controller),
        fitView: controller.fitView,
        centerView: controller.centerView,
        zoomIn: controller.zoomIn,
        zoomOut: controller.zoomOut,
        zoomTo: controller.zoomTo,
        resetZoom: controller.resetZoom
    });
</script>
