import type { FluxFlowDirection, FluxFlowPosition, FluxFlowSide } from '~flux/flow/data';

export type FluxFlowLayoutNode = {
    readonly id: string;

    /** The measured width of the node. The default is the `nodeWidth` option. */
    readonly width?: number;

    /** The measured height of the node. The default is the `nodeHeight` option. */
    readonly height?: number;

    /**
     * The measured center of the anchor of the node, relative to its top-left.
     * Only `layoutFlowTrunk` uses it. Without one, it uses the same inset as a
     * `start` connector.
     */
    readonly anchor?: FluxFlowPosition | null;
};

export type FluxFlowLayoutEdge = {
    readonly from: string;
    readonly to: string;
};

/**
 * One edge, with the sides that fit the layout. Bind it to a
 * `FluxFlowConnection` with `v-bind`.
 */
export type FluxFlowLayoutConnection = {
    readonly from: string;
    readonly to: string;
    readonly fromSide: FluxFlowSide;
    readonly toSide: FluxFlowSide;
};

export type FluxFlowLayoutResult = {
    readonly positions: Record<string, FluxFlowPosition>;
    readonly connections: readonly FluxFlowLayoutConnection[];
};

export type FluxFlowLayoutOptions = {
    /** The top-left corner the layout starts from. */
    readonly x?: number;
    readonly y?: number;

    /** `vertical` runs top to bottom, `horizontal` runs left to right. */
    readonly direction?: FluxFlowDirection;

    /** The gap between two layers. */
    readonly layerGap?: number;

    /** The gap between two nodes inside one layer. */
    readonly nodeGap?: number;

    readonly nodeWidth?: number;
    readonly nodeHeight?: number;
};

/**
 * Lays out a directed graph in layers. Returns a position per node id for
 * `FluxFlowNode`, and the connections for `FluxFlowConnection`. It needs no DOM,
 * so it also runs on the server or in a build step.
 *
 * A node lands one layer past its furthest source. Every layer is centered
 * against the widest one. The layout drops edges to unknown nodes and edges from
 * a node to itself. It accepts graphs with cycles.
 *
 * An edge that closes a cycle runs against the direction of the flow. It leaves
 * and enters on the right in a vertical layout, and on the bottom in a horizontal
 * one.
 *
 * ```ts
 * const {positions, connections} = layoutFlow(
 *     [{id: 'trigger'}, {id: 'charge'}],
 *     [{from: 'trigger', to: 'charge'}]
 * );
 * ```
 */
export function layoutFlow(nodes: readonly FluxFlowLayoutNode[], edges: readonly FluxFlowLayoutEdge[], options: FluxFlowLayoutOptions = {}): FluxFlowLayoutResult {
    const {
        x = 0,
        y = 0,
        direction = 'vertical',
        layerGap = 60,
        nodeGap = 45,
        nodeWidth = 300,
        nodeHeight = 90
    } = options;

    const isVertical = direction === 'vertical';
    const order = nodes.map(node => node.id);
    const known = new Set(order);
    const links = edges.filter(edge => edge.from !== edge.to && known.has(edge.from) && known.has(edge.to));

    const sizes = new Map(nodes.map(node => [node.id, {width: node.width ?? nodeWidth, height: node.height ?? nodeHeight}]));

    const across = (id: string): number => (isVertical ? sizes.get(id)!.width : sizes.get(id)!.height);
    const along = (id: string): number => (isVertical ? sizes.get(id)!.height : sizes.get(id)!.width);

    const {layers, cut} = layerNodes(order, links);
    const extents = layers.map(layer => layer.reduce((total, id, index) => total + across(id) + (index > 0 ? nodeGap : 0), 0));
    const widest = Math.max(0, ...extents);
    const positions: Record<string, FluxFlowPosition> = {};

    let main = 0;

    layers.forEach((layer, index) => {
        let offset = (widest - extents[index]) / 2;

        for (const id of layer) {
            positions[id] = isVertical
                ? {x: x + offset, y: y + main}
                : {x: x + main, y: y + offset};

            offset += across(id) + nodeGap;
        }

        main += Math.max(0, ...layer.map(along)) + layerGap;
    });

    const [forwardFrom, forwardTo]: readonly [FluxFlowSide, FluxFlowSide] = isVertical ? ['bottom', 'top'] : ['right', 'left'];
    const backSide: FluxFlowSide = isVertical ? 'right' : 'bottom';

    const connections = links.map(edge => (cut.has(edge)
        ? {from: edge.from, to: edge.to, fromSide: backSide, toSide: backSide}
        : {from: edge.from, to: edge.to, fromSide: forwardFrom, toSide: forwardTo}));

    return {positions, connections};
}

function layerNodes(order: readonly string[], edges: readonly FluxFlowLayoutEdge[]): { layers: string[][]; cut: Set<FluxFlowLayoutEdge> } {
    const outgoing = new Map<string, FluxFlowLayoutEdge[]>(order.map(id => [id, []]));
    const indegree = new Map<string, number>(order.map(id => [id, 0]));
    const layer = new Map<string, number>(order.map(id => [id, 0]));
    const cut = new Set<FluxFlowLayoutEdge>();

    for (const edge of edges) {
        outgoing.get(edge.from)!.push(edge);
        indegree.set(edge.to, indegree.get(edge.to)! + 1);
    }

    const settled = new Set<string>();
    const queue = order.filter(id => indegree.get(id) === 0);

    let queueHead = 0;

    while (settled.size < order.length) {
        if (queueHead === queue.length) {
            // Every node left is part of a cycle, so this releases the one with the fewest open sources.
            const next = order.filter(id => !settled.has(id)).reduce((best, id) => (indegree.get(id)! < indegree.get(best)! ? id : best));

            indegree.set(next, 0);
            queue.push(next);
        }

        const id = queue[queueHead++];

        if (settled.has(id)) {
            continue;
        }

        settled.add(id);

        for (const edge of outgoing.get(id)!) {
            const to = edge.to;

            if (settled.has(to)) {
                cut.add(edge);

                continue;
            }

            layer.set(to, Math.max(layer.get(to)!, layer.get(id)! + 1));
            indegree.set(to, indegree.get(to)! - 1);

            if (indegree.get(to)! <= 0) {
                queue.push(to);
            }
        }
    }

    const grouped = new Map<number, string[]>();

    for (const id of order) {
        const index = layer.get(id)!;

        let group = grouped.get(index);

        if (!group) {
            group = [];
            grouped.set(index, group);
        }

        group.push(id);
    }

    const layers = [...grouped.keys()]
        .sort((a, b) => a - b)
        .map(index => grouped.get(index)!);

    return {layers, cut};
}
