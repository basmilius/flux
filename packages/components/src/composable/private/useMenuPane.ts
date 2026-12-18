export const MENU_PANE_SELECTOR = '[data-flux-menu-pane]';

// The keydown listener of FluxMenu would call preventDefault on arrow keys meant for the embedded
// control. Escape and Tab keep bubbling, so the menu can close and the focus trap keeps working.
export function onMenuPaneKeydown(evt: KeyboardEvent): void {
    if (evt.key.startsWith('Arrow')) {
        evt.stopPropagation();
    }
}
