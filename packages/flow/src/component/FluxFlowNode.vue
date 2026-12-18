<template>
    <div
        ref="el"
        :class="$style.flowNode"
        :style="{transform: `translate(${position.x}px, ${position.y}px)`}">
        <slot/>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { computed, inject, onBeforeUnmount, onMounted, provide, shallowRef, toRef, useTemplateRef, watch } from 'vue';
    import { useFlowContext } from '~flux/flow/composable/private';
    import { FluxFlowNodeInjectionKey, type FluxFlowNodeRecord, FluxFlowPlacementInjectionKey, type FluxFlowPlacementLink, type FluxFlowPortRecord, type FluxFlowPortRegistration, type FluxFlowPosition, type FluxFlowSize } from '~flux/flow/data';
    import $style from '~flux/flow/css/component/FlowNode.module.scss';

    const props = defineProps<{
        readonly id: string;
        readonly x?: number;
        readonly y?: number;
    }>();

    const el = useTemplateRef<HTMLElement>('el');
    const size = shallowRef<FluxFlowSize>({width: 0, height: 0});
    const anchor = shallowRef<FluxFlowPosition | null>(null);
    const ports = shallowRef<ReadonlyMap<string, FluxFlowPortRecord>>(new Map());

    const registrations = new Map<string, FluxFlowPortRegistration>();

    let observer: ResizeObserver | null = null;

    const controller = useFlowContext();
    const placement = inject(FluxFlowPlacementInjectionKey, null);

    const link: FluxFlowPlacementLink | null = placement && props.x === undefined && props.y === undefined
        ? {id: toRef(() => props.id), size, anchor}
        : null;

    const position = computed<FluxFlowPosition>(() => {
        const placed = link ? placement?.positionOf(props.id) : null;

        return placed ?? {x: props.x ?? 0, y: props.y ?? 0};
    });

    if (link) {
        placement?.registerLink(link);
    }

    provide(FluxFlowNodeInjectionKey, {
        registerPort(port: FluxFlowPortRegistration): void {
            registrations.set(port.id, port);
            measure();
        },
        unregisterPort(id: string): void {
            registrations.delete(id);
            measure();
        }
    });

    let record = createRecord();

    watch(() => props.id, () => {
        controller.unregisterNode(record);
        record = createRecord();
        controller.registerNode(record);
    });

    onMounted(() => {
        controller.registerNode(record);
        measure();
        observer = new ResizeObserver(measure);

        if (el.value) {
            observer.observe(el.value);
        }
    });

    onBeforeUnmount(() => {
        observer?.disconnect();
        observer = null;
        controller.unregisterNode(record);

        if (link) {
            placement?.unregisterLink(link);
        }
    });

    function createRecord(): FluxFlowNodeRecord {
        return {id: props.id, position, size, element: el, anchor, ports};
    }

    function measure(): void {
        const node = el.value;

        if (!node) {
            return;
        }

        size.value = {width: node.offsetWidth, height: node.offsetHeight};
        anchor.value = measureAnchor(node);
        ports.value = measurePorts(node);
    }

    // Divides rects by the live zoom, because offsetLeft is relative to the nearest positioned ancestor.
    function measureOffset(node: HTMLElement, element: Element): FluxFlowPosition {
        const nodeRect = node.getBoundingClientRect();
        const rect = element.getBoundingClientRect();
        const zoom = nodeRect.width / node.offsetWidth;

        return {
            x: (rect.left + rect.width / 2 - nodeRect.left) / zoom,
            y: (rect.top + rect.height / 2 - nodeRect.top) / zoom
        };
    }

    function measureAnchor(node: HTMLElement): FluxFlowPosition | null {
        const element = node.querySelector('[data-flow-anchor]');

        if (!element || node.offsetWidth === 0) {
            return null;
        }

        return measureOffset(node, element);
    }

    function measurePorts(node: HTMLElement): ReadonlyMap<string, FluxFlowPortRecord> {
        const measured = new Map<string, FluxFlowPortRecord>();

        if (node.offsetWidth === 0) {
            return measured;
        }

        for (const {id, side, element} of registrations.values()) {
            if (element.value) {
                measured.set(id, {id, side, offset: measureOffset(node, element.value)});
            }
        }

        return measured;
    }
</script>
