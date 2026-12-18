import { animationFrameDebounce } from '@basmilius/utils';
import { onMounted, onUnmounted, ref, type Ref, watch } from 'vue';

export const TREE_STEP = 24;
export const TREE_MARKER_SIZE = 18;

const CORNER_RADIUS = 9;
const MARKER_RADIUS = TREE_MARKER_SIZE / 2;
const MARKER_GAP = 3;

type TreeNodeRegistration = {
    readonly element: Readonly<Ref<HTMLElement | null>>;
    readonly level: Readonly<Ref<number>>;
};

type MeasuredNode = {
    readonly x: number;
    readonly top: number;
    readonly bottom: number;
    readonly level: number;
};

/**
 * Draws the guide lines of every tree cell in a table as a single SVG path. Measuring reads the layout of every
 * registered cell, so all triggers share one animation frame debounce.
 */
export function useTableTree(container: Readonly<Ref<HTMLElement | null>>) {
    // No effect reads this set, so a reactive proxy would only slow down the mount.
    const registrations = new Set<TreeNodeRegistration>();
    const treeLines = ref('');

    let measured: MeasuredNode[] = [];

    function isUnchanged(nodes: MeasuredNode[]): boolean {
        if (nodes.length !== measured.length) {
            return false;
        }

        for (let index = 0; index < nodes.length; index++) {
            const node = nodes[index];
            const previous = measured[index];

            if (node.level !== previous.level || node.top !== previous.top || node.bottom !== previous.bottom || node.x !== previous.x) {
                return false;
            }
        }

        return true;
    }

    const measure = animationFrameDebounce(() => {
        const root = container.value;

        if (!root || registrations.size === 0) {
            measured = [];
            treeLines.value = '';

            return;
        }

        // A hidden table has no layout to read, so it keeps the previous path.
        if (root.offsetParent === null || root.offsetHeight === 0) {
            return;
        }

        const nodes: MeasuredNode[] = [];

        for (const registration of registrations) {
            const node = measureNode(registration, root);

            if (node) {
                nodes.push(node);
            }
        }

        nodes.sort((a, b) => a.top - b.top);

        if (isUnchanged(nodes)) {
            return;
        }

        measured = nodes;
        treeLines.value = buildPath(nodes);
    });

    function registerTreeNode(element: Readonly<Ref<HTMLElement | null>>, level: Readonly<Ref<number>>): () => void {
        const registration: TreeNodeRegistration = {element, level};

        registrations.add(registration);
        measure();

        return () => {
            registrations.delete(registration);
            measure();
        };
    }

    let observer: ResizeObserver | null = null;

    // Reordering rows does not resize the row group, so the resize observer misses it. The rows of a
    // FluxTableGroup sit one level deeper, which is why this observes the subtree.
    let mutationObserver: MutationObserver | null = null;

    onMounted(() => {
        if (typeof ResizeObserver !== 'undefined') {
            observer = new ResizeObserver(measure);

            if (container.value) {
                observer.observe(container.value);
            }
        }

        if (typeof MutationObserver !== 'undefined') {
            mutationObserver = new MutationObserver(measure);

            if (container.value) {
                mutationObserver.observe(container.value, {childList: true, subtree: true});
            }
        }

        measure();
    });

    onUnmounted(() => {
        observer?.disconnect();
        mutationObserver?.disconnect();
    });

    watch(container, element => {
        observer?.disconnect();
        mutationObserver?.disconnect();

        if (observer && element) {
            observer.observe(element);
        }

        if (mutationObserver && element) {
            mutationObserver.observe(element, {childList: true, subtree: true});
        }
    });

    return {measureTree: measure, registerTreeNode, treeLines};
}

// getBoundingClientRect() includes transforms and the sticky shift, while the path is drawn against the
// layout position. A pinned cell is sticky and becomes the offsetParent of its own branch.
function measureNode(registration: TreeNodeRegistration, root: HTMLElement): MeasuredNode | null {
    const element = registration.element.value;

    if (!element) {
        return null;
    }

    let left = 0;
    let top = 0;
    let current: HTMLElement | null = element;

    while (current && current !== root) {
        left += current.offsetLeft;
        top += current.offsetTop;
        current = current.offsetParent as HTMLElement | null;
    }

    if (current !== root) {
        return null;
    }

    return {
        x: left,
        top,
        bottom: top + element.offsetHeight,
        level: registration.level.value
    };
}

function columnX(node: MeasuredNode, column: number): number {
    return node.x + column * TREE_STEP + TREE_STEP / 2;
}

// Walks from the bottom up, so at any index `open` describes the nodes below it.
function buildPath(nodes: MeasuredNode[]): string {
    const open: boolean[] = [];
    const segments: string[] = [];

    for (let index = nodes.length - 1; index >= 0; index--) {
        const node = nodes[index];
        const {bottom, level, top} = node;
        const centerY = (top + bottom) / 2;
        const isLast = !open[level];
        const hasChildren = index + 1 < nodes.length && nodes[index + 1].level === level + 1;

        for (let depth = 1; depth < level; depth++) {
            if (open[depth]) {
                const x = columnX(node, depth - 1);
                segments.push(`M${x} ${top}V${bottom}`);
            }
        }

        if (level > 0) {
            const x = columnX(node, level - 1);
            const endX = columnX(node, level) - MARKER_RADIUS - MARKER_GAP;

            segments.push(`M${x} ${top}V${isLast ? centerY - CORNER_RADIUS : bottom}`);
            segments.push(`M${x} ${centerY - CORNER_RADIUS}Q${x} ${centerY} ${x + CORNER_RADIUS} ${centerY}H${endX}`);
        }

        if (hasChildren) {
            const x = columnX(node, level);
            segments.push(`M${x} ${centerY + MARKER_RADIUS + MARKER_GAP}V${bottom}`);
        }

        for (let depth = level + 1; depth < open.length; depth++) {
            open[depth] = false;
        }

        open[level] = true;
    }

    return segments.join(' ');
}
