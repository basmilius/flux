<template>
    <slot/>

    <FluxFlowConnection
        v-for="pair of autoConnections"
        :key="`${pair.from} ${pair.to}`"
        :from="pair.from"
        :to="pair.to"/>
</template>

<script
    lang="ts"
    setup>
    import { flattenVNodeTree } from '@flux-ui/internals';
    import { computed, onMounted, provide, ref, shallowReactive, useSlots } from 'vue';
    import { type FluxFlowAlign, type FluxFlowDirection, FluxFlowPlacementInjectionKey, type FluxFlowPlacementLink, type FluxFlowPosition } from '~flux/flow/data';
    import { LABELED_GAP } from '~flux/flow/util';
    import FluxFlowConnection from './FluxFlowConnection.vue';

    const {
        x = 0,
        y = 0,
        gap = 60,
        labelGap,
        direction = 'vertical',
        align = 'center',
        autoConnect = true
    } = defineProps<{
        readonly x?: number;
        readonly y?: number;
        readonly gap?: number;
        readonly labelGap?: number;
        readonly direction?: FluxFlowDirection;
        readonly align?: FluxFlowAlign;
        readonly autoConnect?: boolean;
    }>();

    defineSlots<{
        default(): any;
    }>();

    const slots = useSlots();

    const isMounted = ref(false);
    const links = shallowReactive<FluxFlowPlacementLink[]>([]);

    const positions = computed(() => {
        const placed = new Map<string, FluxFlowPosition>();
        const sizes = links.map(link => link.size.value);
        const isVertical = direction === 'vertical';
        const extents = sizes.map(size => (isVertical ? size.width : size.height));
        const widest = Math.max(0, ...extents);

        let main = 0;

        links.forEach((link, index) => {
            const size = sizes[index];
            const offset = crossOffset(widest, extents[index]);

            placed.set(link.id.value, isVertical
                ? {x: x + offset, y: y + main}
                : {x: x + main, y: y + offset});

            main += (isVertical ? size.height : size.width) + gapAfter(index);
        });

        return placed;
    });

    // The server knows every link while it renders this list and the browser does not yet, so the list
    // stays empty until hydration is done.
    const autoConnections = computed(() => {
        if (!autoConnect || !isMounted.value) {
            return [];
        }

        const claimed = claimedPairs.value;

        return links
            .slice(1)
            .map((link, index) => ({from: links[index].id.value, to: link.id.value}))
            .filter(pair => !claimed.has(`${pair.from} ${pair.to}`));
    });

    const claimedPairs = computed(() => {
        const claimed = new Map<string, boolean>();

        for (const vnode of flattenVNodeTree(slots.default?.() ?? [])) {
            const {from, to, label, icon} = vnode.props ?? {};

            if (vnode.type === FluxFlowConnection && typeof from === 'string' && typeof to === 'string') {
                claimed.set(`${from} ${to}`, !!label || !!icon);
            }
        }

        return claimed;
    });

    onMounted(() => {
        isMounted.value = true;
    });

    provide(FluxFlowPlacementInjectionKey, {
        positionOf: (id: string) => positions.value.get(id) ?? null,
        registerLink: link => void links.push(link),
        unregisterLink: link => {
            const index = links.indexOf(link);

            if (index !== -1) {
                links.splice(index, 1);
            }
        }
    });

    function gapAfter(index: number): number {
        const next = links[index + 1];

        if (!next || !claimedPairs.value.get(`${links[index].id.value} ${next.id.value}`)) {
            return gap;
        }

        return Math.max(labelGap ?? LABELED_GAP[direction], gap);
    }

    function crossOffset(widest: number, extent: number): number {
        switch (align) {
            case 'start':
                return 0;
            case 'center':
                return (widest - extent) / 2;
            case 'end':
                return widest - extent;
        }
    }
</script>
