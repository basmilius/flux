<template>
    <slot/>
</template>

<script
    lang="ts"
    setup>
    import { flattenVNodeTree } from '@flux-ui/internals';
    import { computed, provide, shallowReactive, useSlots } from 'vue';
    import { type FluxFlowDirection, FluxFlowPlacementInjectionKey, type FluxFlowPlacementLink } from '~flux/flow/data';
    import { LABELED_GAP, layoutFlow, layoutFlowTrunk } from '~flux/flow/util';
    import FluxFlowConnection from './FluxFlowConnection.vue';

    const {
        x = 0,
        y = 0,
        direction = 'vertical',
        indent,
        layerGap,
        nodeGap = 45,
        trunk
    } = defineProps<{
        readonly x?: number;
        readonly y?: number;
        readonly direction?: FluxFlowDirection;

        /**
         * The ids that form the trunk, from top to bottom. With this set, the
         * graph lays out as a trunk with branches instead of in layers.
         */
        readonly trunk?: readonly string[];

        /** The x a branch adds per level. Only applies with `trunk`. */
        readonly indent?: number;

        readonly layerGap?: number;
        readonly nodeGap?: number;
    }>();

    defineSlots<{
        default(): any;
    }>();

    const LAYER_GAP = 60;
    const INDENT = 180;

    const slots = useSlots();

    const links = shallowReactive<FluxFlowPlacementLink[]>([]);

    const wiring = computed(() => {
        const edges: { from: string; to: string }[] = [];

        let labeled = false;

        for (const vnode of flattenVNodeTree(slots.default?.() ?? [])) {
            const {from, to, label, icon} = vnode.props ?? {};

            if (vnode.type === FluxFlowConnection && typeof from === 'string' && typeof to === 'string') {
                edges.push({from, to});
                labeled ||= !!label || !!icon;
            }
        }

        return {edges, labeled};
    });

    const positions = computed(() => {
        const measured = links.map(link => ({
            id: link.id.value,
            width: link.size.value.width,
            height: link.size.value.height,
            anchor: link.anchor.value
        }));

        const {edges, labeled} = wiring.value;

        if (trunk) {
            return layoutFlowTrunk(measured, edges, trunk, {
                x,
                y,
                indent: indent ?? (labeled ? LABELED_GAP.horizontal : INDENT),
                nodeGap,
                trunkGap: layerGap ?? LAYER_GAP
            }).positions;
        }

        return layoutFlow(measured, edges, {
            x,
            y,
            direction,
            layerGap: layerGap ?? (labeled ? LABELED_GAP[direction] : LAYER_GAP),
            nodeGap
        }).positions;
    });

    provide(FluxFlowPlacementInjectionKey, {
        positionOf: (id: string) => positions.value[id] ?? null,
        registerLink: link => void links.push(link),
        unregisterLink: link => {
            const index = links.indexOf(link);

            if (index !== -1) {
                links.splice(index, 1);
            }
        }
    });
</script>
