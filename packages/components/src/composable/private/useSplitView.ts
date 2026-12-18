import { useResizeObserver } from '@basmilius/common';
import { useRemembered } from '@flux-ui/internals';
import type { FluxDirection } from '@flux-ui/types';
import { computed, type ComputedRef, nextTick, onMounted, onUnmounted, ref, type Ref, watch } from 'vue';

export type SplitViewPane = {
    readonly id: number;
    readonly key: string | number;
    readonly defaultSize: number | string | undefined;
    readonly minSize: number;
    readonly maxSize: number | undefined;
    readonly isResizable: boolean;
};

export type UseSplitViewOptions = {
    readonly containerRef: Readonly<Ref<HTMLElement | null>>;
    readonly direction: Readonly<Ref<FluxDirection>>;
    readonly panes: Readonly<Ref<readonly SplitViewPane[]>>;
    readonly rememberKey: string | undefined;
};

export type UseSplitViewReturn = {
    readonly sizes: Readonly<Ref<readonly number[]>>;
    readonly templateStyle: ComputedRef<Record<string, string>>;
    readonly isDragging: Readonly<Ref<boolean>>;

    onHandleKeyDown(evt: KeyboardEvent, handleIndex: number): void;
    onHandlePointerDown(evt: PointerEvent, handleIndex: number): void;
};

const HANDLE_SIZE = 6;
const KEY_STEP = 16;
const KEY_STEP_LARGE = 64;

export function useSplitView(options: UseSplitViewOptions): UseSplitViewReturn {
    const sizes = ref<number[]>([]);
    const isDragging = ref(false);
    const persisted = options.rememberKey
        ? useRemembered<number[] | null>(`split-view/${options.rememberKey}`, null)
        : null;

    let measuredSpace = 0;

    const availableSpace = (): number => {
        const el = options.containerRef.value;

        if (!el) {
            return 0;
        }

        const total = options.direction.value === 'horizontal' ? el.clientWidth : el.clientHeight;
        const handleSpace = Math.max(0, options.panes.value.length - 1) * HANDLE_SIZE;

        return Math.max(0, total - handleSpace);
    };

    const computeInitialSizes = (): number[] => {
        const available = availableSpace();
        const persistedValue = persisted?.value;

        // Older versions stored pixels instead of fractions. Those values are ignored.
        if (persistedValue && persistedValue.length === options.panes.value.length && persistedValue.every(fraction => fraction >= 0 && fraction <= 1)) {
            return clampSizes(persistedValue.map(fraction => fraction * available));
        }

        const result: number[] = [];

        let claimed = 0;
        let flexCount = 0;

        for (const pane of options.panes.value) {
            if (typeof pane.defaultSize === 'number') {
                result.push(pane.defaultSize);
                claimed += pane.defaultSize;
            } else if (typeof pane.defaultSize === 'string' && pane.defaultSize.endsWith('%')) {
                const percentage = parseFloat(pane.defaultSize) / 100;
                const size = available * percentage;
                result.push(size);
                claimed += size;
            } else {
                result.push(-1);
                flexCount++;
            }
        }

        const flexShare = flexCount > 0 ? Math.max(0, (available - claimed) / flexCount) : 0;

        return result.map(size => size === -1 ? flexShare : size);
    };

    const clampSizes = (next: number[]): number[] => {
        return next.map((size, i) => {
            const pane = options.panes.value[i];
            const min = pane.minSize;
            const max = pane.maxSize ?? Infinity;

            return Math.min(Math.max(size, min), max);
        });
    };

    const persist = (): void => {
        if (!persisted || measuredSpace <= 0) {
            return;
        }

        persisted.value = sizes.value.map(size => Math.min(1, size / measuredSpace));
    };

    let previousKeys: (string | number)[] = [];

    const remapSizes = (): void => {
        const previousSizes = sizes.value;
        const previousByKey = new Map<string | number, number>();

        for (let i = 0; i < previousKeys.length; i++) {
            previousByKey.set(previousKeys[i], previousSizes[i] ?? 0);
        }

        const nextPanes = options.panes.value;
        const isSameSet = nextPanes.length === previousKeys.length && nextPanes.every((pane, i) => pane.key === previousKeys[i]);

        if (isSameSet) {
            return;
        }

        const hadAnySize = previousSizes.length > 0;
        const reused = nextPanes.map(pane => previousByKey.get(pane.key));
        const fresh = computeInitialSizes();

        sizes.value = nextPanes.map((_, i) => hadAnySize && reused[i] !== undefined ? reused[i] as number : fresh[i]);
        measuredSpace = availableSpace();

        previousKeys = nextPanes.map(pane => pane.key);
    };

    const rescale = (): void => {
        if (isDragging.value) {
            return;
        }

        const available = availableSpace();

        if (available <= 0 || available === measuredSpace || sizes.value.length === 0) {
            return;
        }

        const ratio = measuredSpace > 0 ? available / measuredSpace : 0;
        measuredSpace = available;

        sizes.value = ratio > 0
            ? clampSizes(sizes.value.map(size => size * ratio))
            : computeInitialSizes();
    };

    onMounted(async () => {
        await nextTick();
        previousKeys = options.panes.value.map(pane => pane.key);
        sizes.value = computeInitialSizes();
        measuredSpace = availableSpace();
    });

    useResizeObserver(options.containerRef, () => rescale());

    watch(() => options.panes.value.map(pane => pane.key).join('\0'), () => {
        remapSizes();
    });

    watch(sizes, () => {
        if (!isDragging.value) {
            persist();
        }
    }, {deep: true});

    const templateStyle = computed(() => {
        const direction = options.direction.value;
        const property = direction === 'horizontal' ? 'gridTemplateColumns' : 'gridTemplateRows';
        const tracks: string[] = [];

        for (let i = 0; i < sizes.value.length; i++) {
            tracks.push(`${sizes.value[i]}px`);

            if (i < sizes.value.length - 1) {
                tracks.push(`${HANDLE_SIZE}px`);
            }
        }

        return {[property]: tracks.join(' ')};
    });

    function isHandleResizable(handleIndex: number): boolean {
        const leftPane = options.panes.value[handleIndex];
        const rightPane = options.panes.value[handleIndex + 1];

        return !!leftPane?.isResizable && !!rightPane?.isResizable;
    }

    function applyDelta(handleIndex: number, delta: number): void {
        const next = [...sizes.value];
        const leftIndex = handleIndex;
        const rightIndex = handleIndex + 1;
        const leftPane = options.panes.value[leftIndex];
        const rightPane = options.panes.value[rightIndex];

        const leftMin = leftPane.minSize;
        const leftMax = leftPane.maxSize ?? Infinity;
        const rightMin = rightPane.minSize;
        const rightMax = rightPane.maxSize ?? Infinity;

        let newLeft = next[leftIndex] + delta;
        let newRight = next[rightIndex] - delta;

        if (newLeft < leftMin) {
            const overshoot = leftMin - newLeft;
            newLeft = leftMin;
            newRight -= overshoot;
        } else if (newLeft > leftMax) {
            const overshoot = newLeft - leftMax;
            newLeft = leftMax;
            newRight += overshoot;
        }

        if (newRight < rightMin) {
            const overshoot = rightMin - newRight;
            newRight = rightMin;
            newLeft -= overshoot;
        } else if (newRight > rightMax) {
            const overshoot = newRight - rightMax;
            newRight = rightMax;
            newLeft += overshoot;
        }

        next[leftIndex] = newLeft;
        next[rightIndex] = newRight;

        sizes.value = clampSizes(next);
    }

    let activeDrag: (() => void) | null = null;

    function onHandlePointerDown(evt: PointerEvent, handleIndex: number): void {
        if (evt.button !== 0 || !isHandleResizable(handleIndex)) {
            return;
        }

        evt.preventDefault();

        const target = evt.currentTarget as HTMLElement;
        const pointerId = evt.pointerId;
        const controller = new AbortController();
        target.setPointerCapture(pointerId);

        isDragging.value = true;

        const isHorizontal = options.direction.value === 'horizontal';
        const startCoord = isHorizontal ? evt.clientX : evt.clientY;
        const startSizes = [...sizes.value];

        const stop = (): void => {
            controller.abort();

            if (target.hasPointerCapture(pointerId)) {
                target.releasePointerCapture(pointerId);
            }

            isDragging.value = false;
            activeDrag = null;
        };

        const onMove = (moveEvt: PointerEvent): void => {
            const currentCoord = isHorizontal ? moveEvt.clientX : moveEvt.clientY;
            const delta = currentCoord - startCoord;

            sizes.value = clampSizes(startSizes.map((size, i) => {
                if (i === handleIndex) {
                    return size + delta;
                }

                if (i === handleIndex + 1) {
                    return size - delta;
                }

                return size;
            }));
        };

        const onUp = (): void => {
            stop();
            persist();
        };

        activeDrag = stop;

        target.addEventListener('pointermove', onMove, {signal: controller.signal});
        target.addEventListener('pointerup', onUp, {signal: controller.signal});
        target.addEventListener('pointercancel', onUp, {signal: controller.signal});
    }

    onUnmounted(() => activeDrag?.());

    function onHandleKeyDown(evt: KeyboardEvent, handleIndex: number): void {
        if (!isHandleResizable(handleIndex)) {
            return;
        }

        const isHorizontal = options.direction.value === 'horizontal';
        const decreaseKey = isHorizontal ? 'ArrowLeft' : 'ArrowUp';
        const increaseKey = isHorizontal ? 'ArrowRight' : 'ArrowDown';
        const step = evt.shiftKey ? KEY_STEP_LARGE : KEY_STEP;

        if (evt.key === decreaseKey) {
            evt.preventDefault();
            applyDelta(handleIndex, -step);
        } else if (evt.key === increaseKey) {
            evt.preventDefault();
            applyDelta(handleIndex, step);
        } else if (evt.key === 'Home') {
            evt.preventDefault();
            const leftPane = options.panes.value[handleIndex];
            const delta = leftPane.minSize - sizes.value[handleIndex];
            applyDelta(handleIndex, delta);
        } else if (evt.key === 'End') {
            evt.preventDefault();
            const leftPane = options.panes.value[handleIndex];
            const max = leftPane.maxSize ?? sizes.value[handleIndex] + sizes.value[handleIndex + 1] - options.panes.value[handleIndex + 1].minSize;
            const delta = max - sizes.value[handleIndex];
            applyDelta(handleIndex, delta);
        }
    }

    return {
        sizes,
        templateStyle,
        isDragging,
        onHandleKeyDown,
        onHandlePointerDown
    };
}
