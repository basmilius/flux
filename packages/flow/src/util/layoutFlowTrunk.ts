import type { FluxFlowPosition, FluxFlowSide } from '~flux/flow/data';
import { alignOffset, FALLBACK_INSET } from './geometry';
import type { FluxFlowLayoutConnection, FluxFlowLayoutEdge, FluxFlowLayoutNode, FluxFlowLayoutResult } from './layoutFlow';

export type FluxFlowTrunkLayoutOptions = {
    /** The top-left corner the trunk starts from. */
    readonly x?: number;
    readonly y?: number;

    /** The x a branch adds per level. */
    readonly indent?: number;

    /** The gap between two nodes that sit below each other. */
    readonly nodeGap?: number;

    /** The gap between a trunk node with its branch and the next trunk node. */
    readonly trunkGap?: number;

    readonly nodeWidth?: number;
    readonly nodeHeight?: number;
};

/**
 * Lays out a graph as a trunk with branches. The nodes named in `trunk` run
 * down, each one centered under the one before it. The nodes connected to a
 * trunk node sit to its right, indented per level. It needs no DOM.
 *
 * Use it for a list of rules, where the actions of one rule stay together. Use
 * `layoutFlow` for a pipeline.
 *
 * The layout walks a branch depth first, in the order of `edges`, and puts every
 * node below the previous one. The next trunk node starts below the whole branch.
 *
 * The layout skips an id in `trunk` that does not exist. A node that two trunk
 * nodes reach belongs to the first. A node that no trunk node reaches lands below
 * the trunk.
 *
 * ```ts
 * const {positions} = layoutFlowTrunk(
 *     [{id: 'step-1'}, {id: 'check'}],
 *     [{from: 'step-1', to: 'check'}],
 *     ['step-1']
 * );
 * ```
 */
export function layoutFlowTrunk(nodes: readonly FluxFlowLayoutNode[], edges: readonly FluxFlowLayoutEdge[], trunk: readonly string[], options: FluxFlowTrunkLayoutOptions = {}): FluxFlowLayoutResult {
    const {
        x = 0,
        y = 0,
        indent = 180,
        nodeGap = 45,
        trunkGap = 60,
        nodeWidth = 300,
        nodeHeight = 90
    } = options;

    const known = new Set(nodes.map(node => node.id));
    const sizes = new Map(nodes.map(node => [node.id, {width: node.width ?? nodeWidth, height: node.height ?? nodeHeight}]));
    const anchors = new Map(nodes.map(node => [node.id, node.anchor ?? null]));

    const exitOffset = (id: string): number => sizes.get(id)!.height / 2;
    const entryOffset = (id: string): number => alignOffset(sizes.get(id)!.height, 'start', anchors.get(id)?.y ?? FALLBACK_INSET);

    const spine = trunk.filter(id => known.has(id));
    const onSpine = new Set(spine);

    const links = edges.filter(edge => edge.from !== edge.to && known.has(edge.from) && known.has(edge.to));
    const outgoing = new Map<string, string[]>(nodes.map(node => [node.id, []]));

    for (const edge of links) {
        outgoing.get(edge.from)!.push(edge.to);
    }

    const positions: Record<string, FluxFlowPosition> = {};
    const depths = new Map<string, number>();
    const placed = new Set<string>();

    function walk(id: string, depth: number, top: number): number {
        positions[id] = {x: x + indent * depth, y: top};
        depths.set(id, depth);
        placed.add(id);

        let next = top + sizes.get(id)!.height + nodeGap;

        for (const child of outgoing.get(id)!) {
            if (!onSpine.has(child) && !placed.has(child)) {
                next = walk(child, depth + 1, next);
            }
        }

        return next;
    }

    let cursor = y;
    let previous: { readonly x: number; readonly width: number } | null = null;

    for (const id of spine) {
        const size = sizes.get(id)!;
        const trunkX: number = previous ? previous.x + (previous.width - size.width) / 2 : x;

        positions[id] = {x: trunkX, y: cursor};
        depths.set(id, 0);
        placed.add(id);
        previous = {x: trunkX, width: size.width};

        let branch = cursor;
        let opening = true;

        for (const child of outgoing.get(id)!) {
            if (onSpine.has(child) || placed.has(child)) {
                continue;
            }

            if (opening) {
                branch = cursor + exitOffset(id) - entryOffset(child);
                opening = false;
            }

            branch = walk(child, 1, branch);
        }

        cursor = Math.max(cursor + size.height + nodeGap, branch) - nodeGap + trunkGap;
    }

    for (const node of nodes) {
        if (!placed.has(node.id)) {
            positions[node.id] = {x, y: cursor};
            depths.set(node.id, 0);
            cursor += sizes.get(node.id)!.height + nodeGap;
        }
    }

    const connections = links.map(edge => ({from: edge.from, to: edge.to, ...sidesOf(edge, onSpine, depths)}));

    return {positions, connections};
}

function sidesOf(edge: FluxFlowLayoutEdge, onSpine: ReadonlySet<string>, depths: ReadonlyMap<string, number>): Pick<FluxFlowLayoutConnection, 'fromSide' | 'toSide'> {
    const from: FluxFlowSide = 'bottom';

    if (onSpine.has(edge.from) && onSpine.has(edge.to)) {
        return {fromSide: from, toSide: 'top'};
    }

    if (onSpine.has(edge.from)) {
        return {fromSide: 'right', toSide: 'left'};
    }

    return {fromSide: from, toSide: (depths.get(edge.to) ?? 0) > (depths.get(edge.from) ?? 0) ? 'left' : 'top'};
}
