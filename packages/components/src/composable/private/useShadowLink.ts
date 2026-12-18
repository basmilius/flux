import { type ComponentPublicInstance, onMounted, onUpdated, ref, type Ref, type ShallowRef, unref } from 'vue';

const INTERACTIVE_SELECTOR = 'a, button, input, label, select, textarea, [role="button"]';
const LINK_ATTRIBUTES = ['href', 'rel', 'target'];

function isInteractiveClick(event: Event, host: HTMLElement): boolean {
    for (const node of event.composedPath()) {
        if (node === host || (node instanceof Node && node.getRootNode() === host.shadowRoot)) {
            return false;
        }

        if (node instanceof Element && node.matches(INTERACTIVE_SELECTOR)) {
            return true;
        }
    }

    return false;
}

/**
 * Wraps the content of a host in its link through a shadow root, so the parser never sees an anchor inside an
 * anchor. The link in the light tree stays the keyboard and screen reader target.
 */
export function useShadowLink(hostRef: Readonly<ShallowRef<HTMLElement | null>>, linkRef: Readonly<ShallowRef<ComponentPublicInstance | null>>, isRoute: () => boolean): Ref<boolean> {
    const isWrapped = ref(false);

    let anchor: HTMLAnchorElement | null = null;
    let isSuspended = false;

    onMounted(sync);
    onUpdated(sync);

    function createAnchor(host: HTMLElement): HTMLAnchorElement {
        const root = host.attachShadow({mode: 'open'});
        const linkSlot = document.createElement('slot');
        const wrapper = document.createElement('a');

        linkSlot.name = 'link';

        wrapper.tabIndex = -1;

        // A link ignores `presentation`, so `generic` is what keeps assistive technology from
        // finding a second link around the cells of a row.
        wrapper.setAttribute('role', 'generic');

        wrapper.style.cssText = 'display: contents; color: inherit; text-decoration: none;';
        wrapper.append(document.createElement('slot'));
        wrapper.addEventListener('auxclick', onClick);
        wrapper.addEventListener('click', onClick);

        root.append(linkSlot, wrapper);

        return wrapper;
    }

    function sync(): void {
        const host = unref(hostRef);
        const link = unref(linkRef)?.$el;

        if (!host || isSuspended) {
            return;
        }

        if (!(link instanceof HTMLAnchorElement)) {
            anchor?.removeAttribute('href');
            isWrapped.value = false;

            return;
        }

        anchor ??= createAnchor(host);

        for (const name of LINK_ATTRIBUTES) {
            const value = link.getAttribute(name);

            if (value === null) {
                anchor.removeAttribute(name);
            } else {
                anchor.setAttribute(name, value);
            }
        }

        isWrapped.value = true;
    }

    // Preventing the default would also undo a checkbox and stop a submit, so the anchor stops
    // being a link for the rest of this click instead.
    function suspend(): void {
        anchor?.removeAttribute('href');
        isSuspended = true;

        setTimeout(() => {
            isSuspended = false;
            sync();
        });
    }

    function onClick(event: MouseEvent): void {
        const host = unref(hostRef);
        const link = unref(linkRef)?.$el;

        if (!host || !(link instanceof HTMLAnchorElement)) {
            return;
        }

        if (isInteractiveClick(event, host)) {
            suspend();

            return;
        }

        // The same conditions as RouterLink.
        if (!isRoute() || event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || link.target === '_blank') {
            return;
        }

        event.preventDefault();
        link.click();
    }

    return isWrapped;
}
