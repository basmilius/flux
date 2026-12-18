---
outline: deep

emits:
    -   name: click
        description: Triggered when the menu item is clicked.
        type: [ MouseEvent ]

    -   name: mouseenter
        description: Triggered when the menu item is hovered.
        type: [ MouseEvent ]

    -   name: mouseleave
        description: Triggered when the menu item is no longer hovered.
        type: [ MouseEvent ]

props:
    -   name: type
        description: The type of menu item.
        type: [ '"button"', '"link"', '"route"', '"none"' ]
        default: button
        optional: true

    -   name: disabled
        description: Disable the menu item.
        type: boolean
        optional: true

    -   name: icon-leading
        description: The icon at the start of the menu item.
        type: FluxIconName
        optional: true

    -   name: icon-trailing
        description: The icon at the end of the menu item.
        type: FluxIconName
        optional: true

    -   name: is-loading
        description: Shows a loading state within the menu item instead of the icon at the start.
        type: boolean
        optional: true

    -   name: label
        description: The label that is shown in the menu item.
        type: string
        optional: true

    -   name: command
        description: The label of the menu item command.
        type: string
        optional: true

    -   name: command-icon
        description: The icon of the menu item command.
        type: FluxIconName
        optional: true

    -   name: command-loading
        description: Enables the loading state of the command.
        type: boolean
        optional: true

    -   name: image-src
        description: An image that is shown instead of the leading icon.
        type: string
        optional: true

    -   name: image-alt
        description: An accessible label for the image.
        type: string
        optional: true

    -   name: is-active
        description: Indicates that the menu item is active.
        type: boolean
        optional: true

    -   name: is-destructive
        description: Indicates that the menu item is a destructive action.
        type: boolean
        optional: true

    -   name: is-highlighted
        description: Indicates that the menu item is highlighted.
        type: boolean
        optional: true

    -   name: is-indented
        description: Indicates that the menu item is indented (e.g. in a sub-menu structure).
        type: boolean
        optional: true

    -   name: is-persistent
        description: Keeps the surrounding menu (context menu or flyout) open when this item is clicked, instead of closing it. By default a menu item closes the menu on click.
        type: boolean
        optional: true

    -   name: is-selectable
        description: Indicates that the menu item is selectable.
        type: boolean
        optional: true

    -   name: is-selected
        description: Indicates that the menu item is selected. Only works if is-selectable is also enabled.
        type: boolean
        optional: true

    -   name: role
        description: Overrides the ARIA role of the menu item. Defaults to menuitem, or menuitemradio when is-selectable is enabled. Menu checkbox and Menu toggle use this to render as a menuitemcheckbox.
        type: string
        optional: true

    -   name: tabindex
        description: The tabindex of the menu item, works exactly the same as html.
        type: [ 'string', 'number' ]
        optional: true

    -   name: href
        description: This prop is enabled if the menu item's type is set to link. It's the same as the <a> HTML element.
        type: string
        optional: true

    -   name: rel
        description: This prop is enabled if the menu item's type is set to link. It's the same as the <a> HTML element.
        type: string
        optional: true

    -   name: target
        description: This prop is enabled if the menu item's type is set to link. It's the same as the <a> HTML element.
        type: string
        optional: true

    -   name: to
        description: This prop is enabled if the menu item's type is set to route. This integrates with Vue Router.
        type: FluxTo
        optional: true

slots:
    -   name: before
        description: Custom content shown before the label, replacing the leading icon.

    -   name: after
        description: Custom content shown after the label, alongside the optional command label.

requiredIcons:
    - circle-check
---

# Menu item

The menu item is a single action or link in a [Menu](./). It accepts most of the props of a button, and can show an icon, an image and a command such as a keyboard shortcut.

It has active, destructive, highlighted, selected and loading states.

::: render
render=../../code/components/menu/item/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A simple menu item with an icon.
example=../../code/components/menu/item/basic.vue
:::

::: example Selectable || Menu items can be selectable, mostly used within groups.
example=../../code/components/menu/item/selectable.vue
:::

::: example Persistent || Mark items with is-persistent to keep the surrounding menu open on click, useful for toggles and multi-select actions. Items without it (like Done) still close the menu.
example=../../code/components/menu/item/persistent.vue
:::

::: example Keybind || Each menu item can have a keybind (command).
example=../../code/components/menu/item/keybind.vue
:::

::: example Navigate || An icon at the end shows that the item leads to another view.
example=../../code/components/menu/item/navigate.vue
:::

::: example Spinner || A spinner can replace the leading icon or the command while something is loading.
example=../../code/components/menu/item/spinner.vue
:::

## Used components

- [Icon](../icon)
- [Spinner](../spinner)
