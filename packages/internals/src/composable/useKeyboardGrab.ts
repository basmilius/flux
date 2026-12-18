import { computed, type ComputedRef, type MaybeRefOrGetter, ref, type Ref, toValue, unref } from 'vue';

export type KeyboardGrabDirection = 'up' | 'down' | 'left' | 'right';

export type KeyboardGrabMessages = {
    readonly grabbed: string;
    readonly movedUp: string;
    readonly movedDown: string;
    readonly movedLeft: string;
    readonly movedRight: string;
    readonly dropped: string;
    readonly cancelled: string;
};

export type UseKeyboardGrabOptions<TPos> = {
    readonly isDraggable: Ref<boolean>;
    readonly itemId: Ref<string | number | null | undefined>;
    readonly grabbedId: Ref<string | number | null>;

    /** Read on every announcement, so a getter follows a locale change. A message left out stays English. */
    readonly messages?: MaybeRefOrGetter<Partial<KeyboardGrabMessages>>;

    onGrab(): TPos;
    onMove(direction: KeyboardGrabDirection): void;
    onCommit(origin: TPos | null): void;
    onCancel(origin: TPos | null): void;
    announce?(message: string): void;
};

export type UseKeyboardGrabReturn = {
    readonly isGrabbed: ComputedRef<boolean>;
    handleKeyDown(evt: KeyboardEvent): void;
    release(): void;
};

const DEFAULT_MESSAGES: KeyboardGrabMessages = {
    grabbed: 'Grabbed, use arrow keys to move',
    movedUp: 'Moved up',
    movedDown: 'Moved down',
    movedLeft: 'Moved left',
    movedRight: 'Moved right',
    dropped: 'Dropped',
    cancelled: 'Cancelled'
};

let liveRegion: HTMLElement | null = null;

function ensureLiveRegion(): HTMLElement {
    if (liveRegion) {
        return liveRegion;
    }

    if (typeof document === 'undefined') {
        return null as unknown as HTMLElement;
    }

    const region = document.createElement('div');
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'true');
    region.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
    document.body.appendChild(region);
    liveRegion = region;

    return region;
}

export function defaultAnnounce(message: string): void {
    const region = ensureLiveRegion();

    if (!region) {
        return;
    }

    region.textContent = '';

    requestAnimationFrame(() => {
        region.textContent = message;
    });
}

/**
 * Moves an item with the keyboard. Space and Enter grab and drop it, Escape cancels, and the arrow keys
 * call `onMove`, where the component does the move itself.
 */
export default function useKeyboardGrab<TPos>(options: UseKeyboardGrabOptions<TPos>): UseKeyboardGrabReturn {
    const origin = ref<TPos | null>(null);
    const announceMessage = options.announce ?? defaultAnnounce;

    const isGrabbed = computed<boolean>(() => {
        const id = unref(options.itemId);
        const grabbed = unref(options.grabbedId);

        return id != null && grabbed === id;
    });

    function announce(message: keyof KeyboardGrabMessages): void {
        announceMessage(toValue(options.messages)?.[message] ?? DEFAULT_MESSAGES[message]);
    }

    function release(): void {
        origin.value = null;
    }

    function handleKeyDown(evt: KeyboardEvent): void {
        if (!unref(options.isDraggable)) {
            return;
        }

        const id = unref(options.itemId);

        if (id == null) {
            return;
        }

        if (!isGrabbed.value) {
            if (evt.key === ' ' || evt.key === 'Enter') {
                evt.preventDefault();
                origin.value = options.onGrab() as TPos;
                announce('grabbed');
            }

            return;
        }

        switch (evt.key) {
            case 'ArrowUp':
                evt.preventDefault();
                options.onMove('up');
                announce('movedUp');
                break;

            case 'ArrowDown':
                evt.preventDefault();
                options.onMove('down');
                announce('movedDown');
                break;

            case 'ArrowLeft':
                evt.preventDefault();
                options.onMove('left');
                announce('movedLeft');
                break;

            case 'ArrowRight':
                evt.preventDefault();
                options.onMove('right');
                announce('movedRight');
                break;

            // `origin` is null when the component remounted during the grab, as a calendar item does
            // when it moves to another cell. Commit and cancel still have to run then.
            case ' ':
            case 'Enter': {
                evt.preventDefault();
                const originValue = origin.value;
                origin.value = null;

                options.onCommit(originValue);
                announce('dropped');
                break;
            }

            case 'Escape': {
                evt.preventDefault();
                const originValue = origin.value;
                origin.value = null;

                options.onCancel(originValue);
                announce('cancelled');
                break;
            }
        }
    }

    return {
        isGrabbed,
        handleKeyDown,
        release
    };
}
