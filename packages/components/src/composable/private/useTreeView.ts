import type { FluxColor, FluxIconName } from '@flux-ui/types';
import { computed, type ComputedRef, nextTick, ref, type Ref, unref, watch } from 'vue';

export type TreeBaseOption = {
    readonly id: string | number;
    readonly label: string;
    readonly icon?: FluxIconName;
    readonly color?: FluxColor | string;
    readonly disabled?: boolean;
    readonly children?: TreeBaseOption[];
};

export type TreeFlatNode<TOption extends TreeBaseOption = TreeBaseOption> = TOption & {
    readonly depth: number;
    readonly isLast: boolean;
    readonly hasChildren: boolean;
    readonly lineGuides: boolean[];
    readonly ancestorIds: (string | number)[];
};

export const INITIAL_HIGHLIGHTED_INDEX = -1;

// The connector draws the link to the direct parent, so guides only cover the levels above it and root
// children get none.
function childGuides(depth: number, parentGuides: boolean[], isLast: boolean): boolean[] {
    return depth === 0 ? [] : [...parentGuides, !isLast];
}

export function flattenVisible<TOption extends TreeBaseOption>(
    nodes: TOption[],
    depth: number,
    expanded: Set<string | number>,
    parentGuides: boolean[] = [],
    ancestorIds: (string | number)[] = []
): TreeFlatNode<TOption>[] {
    return nodes.flatMap((node, index) => {
        const isLast = index === nodes.length - 1;
        const hasChildren = !!node.children?.length;
        const flatNode = {...node, depth, isLast, hasChildren, lineGuides: parentGuides, ancestorIds} as TreeFlatNode<TOption>;

        if (hasChildren && expanded.has(node.id)) {
            return [flatNode, ...flattenVisible(node.children as TOption[], depth + 1, expanded, childGuides(depth, parentGuides, isLast), [...ancestorIds, node.id])];
        }

        return [flatNode];
    });
}

export function flattenAll<TOption extends TreeBaseOption>(
    nodes: TOption[],
    depth = 0,
    ancestorIds: (string | number)[] = []
): TreeFlatNode<TOption>[] {
    return nodes.flatMap(node => [
        {...node, depth, isLast: false, hasChildren: !!node.children?.length, lineGuides: [] as boolean[], ancestorIds} as TreeFlatNode<TOption>,
        ...(node.children ? flattenAll(node.children as TOption[], depth + 1, [...ancestorIds, node.id]) : [])
    ]);
}

// `depth` counts the levels that are visible without interaction. With 1 only the roots show.
export function collectExpandedIds<TOption extends TreeBaseOption>(
    nodes: TOption[],
    depth: number,
    currentDepth = 0
): (string | number)[] {
    if (currentDepth >= depth - 1) {
        return [];
    }

    return nodes.flatMap(node => node.children?.length
        ? [node.id, ...collectExpandedIds(node.children as TOption[], depth, currentDepth + 1)]
        : []);
}

function subtreeMatches(node: TreeBaseOption, query: string, matches: WeakMap<TreeBaseOption, boolean>): boolean {
    const cached = matches.get(node);

    if (cached !== undefined) {
        return cached;
    }

    const matched = node.label.toLowerCase().includes(query)
        || (node.children ?? []).some(child => subtreeMatches(child, query, matches));

    matches.set(node, matched);

    return matched;
}

export function flattenSearch<TOption extends TreeBaseOption>(
    nodes: TOption[],
    query: string,
    depth = 0,
    parentGuides: boolean[] = [],
    ancestorIds: (string | number)[] = []
): TreeFlatNode<TOption>[] {
    return flattenMatchingNodes(nodes, query, new WeakMap(), depth, parentGuides, ancestorIds);
}

function flattenMatchingNodes<TOption extends TreeBaseOption>(
    nodes: TOption[],
    query: string,
    matches: WeakMap<TreeBaseOption, boolean>,
    depth: number,
    parentGuides: boolean[],
    ancestorIds: (string | number)[]
): TreeFlatNode<TOption>[] {
    const kept = nodes.filter(node => subtreeMatches(node, query, matches));

    return kept.flatMap((node, index) => {
        const isLast = index === kept.length - 1;
        const children = node.children?.length
            ? flattenMatchingNodes(node.children as TOption[], query, matches, depth + 1, childGuides(depth, parentGuides, isLast), [...ancestorIds, node.id])
            : [];

        const flatNode = {...node, depth, isLast, hasChildren: children.length > 0, lineGuides: parentGuides, ancestorIds} as TreeFlatNode<TOption>;

        return [flatNode, ...children];
    });
}

export function useTreeView<TNode extends TreeFlatNode>(params: {
    readonly expandedIds: Ref<Set<string | number>>;
    readonly nodeElementRefs: Readonly<Ref<HTMLDivElement[] | null | undefined>>;
    readonly visibleNodes: ComputedRef<TNode[]>;
}): {
    readonly highlightedIndex: Ref<number>;
    readonly highlightedId: ComputedRef<string | number | null>;
    toggleExpand: (nodeId: string | number) => void;
    onExpandClick: (node: TNode, evt: MouseEvent) => void;
    onKeyNavigate: (evt: KeyboardEvent, onActivate: (node: TNode) => void) => boolean;
} {
    const highlightedIndex = ref(INITIAL_HIGHLIGHTED_INDEX);
    const highlightedId = computed(() => {
        const index = unref(highlightedIndex);

        return index >= 0 ? (unref(params.visibleNodes)[index]?.id ?? null) : null;
    });

    function toggleExpand(nodeId: string | number): void {
        const ids = new Set(unref(params.expandedIds));

        if (ids.has(nodeId)) {
            ids.delete(nodeId);
        } else {
            ids.add(nodeId);
        }

        params.expandedIds.value = ids;
    }

    function onExpandClick(node: TNode, evt: MouseEvent): void {
        if (!node.children?.length) {
            return;
        }

        evt.stopPropagation();
        toggleExpand(node.id);
    }

    function onKeyNavigate(evt: KeyboardEvent, onActivate: (node: TNode) => void): boolean {
        const nodes = unref(params.visibleNodes);
        const current = unref(highlightedIndex);

        if (nodes.length === 0) {
            return false;
        }

        switch (evt.key) {
            case 'ArrowDown':
                evt.preventDefault();
                highlightedIndex.value = current === INITIAL_HIGHLIGHTED_INDEX
                    ? 0
                    : Math.min(nodes.length - 1, current + 1);

                return true;

            case 'ArrowUp':
                evt.preventDefault();
                highlightedIndex.value = current === INITIAL_HIGHLIGHTED_INDEX
                    ? nodes.length - 1
                    : Math.max(0, current - 1);

                return true;

            case 'ArrowRight':
                evt.preventDefault();

                if (current >= 0) {
                    const node = nodes[current];

                    if (node.children?.length) {
                        if (!unref(params.expandedIds).has(node.id)) {
                            toggleExpand(node.id);
                        } else if (current + 1 < nodes.length && nodes[current + 1].depth > node.depth) {
                            highlightedIndex.value = current + 1;
                        }
                    }
                }

                return true;

            case 'ArrowLeft':
                evt.preventDefault();

                if (current >= 0) {
                    const node = nodes[current];

                    if (node.children?.length && unref(params.expandedIds).has(node.id)) {
                        toggleExpand(node.id);
                    } else if (node.depth > 0) {
                        for (let i = current - 1; i >= 0; i--) {
                            if (nodes[i].depth === node.depth - 1) {
                                highlightedIndex.value = i;
                                break;
                            }
                        }
                    }
                }

                return true;

            case 'Enter':
            case ' ':
                evt.preventDefault();

                if (current >= 0 && nodes[current]) {
                    onActivate(nodes[current]);
                }

                return true;

            default:
                if (evt.key.length === 1) {
                    const lowerKey = evt.key.toLowerCase();
                    let matchIndex = nodes.findIndex((node, i) => i > current && node.label.toLowerCase().startsWith(lowerKey));

                    if (matchIndex < 0) {
                        matchIndex = nodes.findIndex(node => node.label.toLowerCase().startsWith(lowerKey));
                    }

                    if (matchIndex >= 0) {
                        highlightedIndex.value = matchIndex;

                        return true;
                    }
                }

                return false;
        }
    }

    watch(highlightedIndex, index => {
        if (index < 0) {
            return;
        }

        nextTick(() => unref(params.nodeElementRefs)?.[index]?.scrollIntoView({block: 'nearest'}));
    });

    watch(params.visibleNodes, (nodes, previousNodes) => {
        const current = unref(highlightedIndex);

        if (current < 0) {
            return;
        }

        const previousId = previousNodes?.[current]?.id;

        if (previousId !== undefined) {
            const nextIndex = nodes.findIndex(node => node.id === previousId);

            if (nextIndex >= 0) {
                highlightedIndex.value = nextIndex;

                return;
            }
        }

        if (current >= nodes.length) {
            highlightedIndex.value = Math.max(INITIAL_HIGHLIGHTED_INDEX, nodes.length - 1);
        }
    });

    return {highlightedIndex, highlightedId, toggleExpand, onExpandClick, onKeyNavigate};
}
