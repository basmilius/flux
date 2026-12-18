import { unwrapElement } from '@basmilius/common';
import { type ComponentPublicInstance, type Ref, shallowRef, watch, type WatchSource } from 'vue';

export type TeleportTarget = {
    readonly key: number;
    readonly to: string | HTMLElement;
};

/**
 * Where a popup teleports: a host inside the open modal dialog around its anchor (a FluxFlyout),
 * or the body. A modal dialog makes everything outside it inert, so a popup opened from inside
 * one must become its descendant to receive clicks and focus. The target is resolved each time
 * the popup opens, and stays put while it closes so a leave transition is not moved.
 *
 * Bind both fields: `<Teleport :key="teleport.key" :to="teleport.to">`. Changing `to` on a
 * mounted Teleport moves its end anchor in front of its content, after which Vue inserts and
 * removes nodes against the wrong anchor; a new key mounts a fresh Teleport instead.
 */
export default function useTeleportTarget(anchorRef: Readonly<Ref<ComponentPublicInstance | HTMLElement | null>>, isOpen: WatchSource<boolean>): Readonly<Ref<TeleportTarget>> {
    const target = shallowRef<TeleportTarget>({key: 0, to: 'body'});

    watch(isOpen, isOpen => {
        if (!isOpen) {
            return;
        }

        const dialog = unwrapElement(anchorRef)?.closest<HTMLDialogElement>('dialog:modal');
        const to = dialog ? dialogHost(dialog) : 'body';

        if (to !== target.value.to) {
            target.value = {key: target.value.key + 1, to};
        }
    });

    return target;
}

// Teleporting into the dialog itself breaks Vue: a v-if among the dialog's own children takes a
// teleported node as its insert anchor, which is gone again once the popup unmounts in the same
// patch. A host that is never removed keeps those anchors valid.
function dialogHost(dialog: HTMLDialogElement): HTMLElement {
    let host = dialog.querySelector<HTMLElement>(':scope > [data-flux-popup-host]');

    if (!host) {
        host = document.createElement('div');
        host.dataset.fluxPopupHost = '';
        host.style.display = 'contents';
        dialog.append(host);
    }

    return host;
}
