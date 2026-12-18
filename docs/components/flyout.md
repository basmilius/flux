---
outline: deep

emits:
    -   name: close
        description: Triggered when the flyout is closed.
        type: [  ]

    -   name: open
        description: Triggered when the flyout is opened.
        type: [  ]

props:
    -   name: direction
        description: Specifies in what direction the flyout should open.
        type: FluxDirection
        default: vertical
        optional: true

    -   name: label
        description: An accessible label for the flyout pane, exposed as aria-label on the dialog.
        type: string
        optional: true

    -   name: margin
        description: A margin from the opener element.
        type: number
        default: 9
        optional: true

    -   name: is-auto-width
        description: When enabled the pane sizes itself to its content instead of using the configured width.
        type: boolean
        optional: true

    -   name: width
        description: The width of the flyout pane in pixels (or any valid CSS length).
        type: [ number, string ]
        optional: true

slots:
    -   name: default
        description: The content of the flyout.
        type:
            paneX: number
            paneY: number
            openerWidth: number
            openerHeight: number
            close: "(): void"

    -   name: opener
        description: The element that opens the flyout.
        type:
            isOpen: boolean
            close: "(): void"
            open: "(): void"
            toggle: "(): void"
---

# Flyout

A flyout provides a hidden interactable pane that can be toggled open or closed by an opener element. Flyouts can be positioned vertically or horizontally and support configurable dimensions for enhanced flexibility.

::: render
render=../code/components/flyout/preview.vue
:::

::: tip
The flyout pane is exposed as a `role="dialog"` and traps focus while open. Provide a `label` so assistive technology can announce the pane.
:::

<FrontmatterDocs/>

## Examples

::: example Menu || Flyouts are great for rendering hidden menus.
example=../code/components/flyout/menu.vue
:::

::: example Submenu || A menu inside a flyout can open submenus of its own.
example=../code/components/flyout/submenu.vue
:::

::: example Information || More information about an entity can also be shown within a flyout.
example=../code/components/flyout/information.vue
:::

## Used components

- [Pane](./pane)
