---
outline: deep

emits:
    -   name: update:is-expanded
        description: Triggered when the expandable expands or collapses.
        type: [ boolean ]

props:
    -   name: icon
        description: The icon of the expandable header.
        type: FluxIconName
        optional: true

    -   name: is-expanded
        description: Whether the expandable is expanded. Use it with v-model:is-expanded to control the expandable from the outside.
        type: boolean
        default: false
        optional: true

    -   name: label
        description: The label of the expandable header.
        type: string
        optional: true

slots:
    -   name: default
        description: The content of the expandable.

    -   name: header
        description: A custom header for the expandable.
        type:
            contentId: string
            headerId: string
            label: string
            isExpanded: boolean
            close: "(): void"
            open: "(): void"
            toggle: "(): void"

    -   name: body
        description: A custom body for the expandable.
        type:
            contentId: string
            headerId: string
            label: string
            close: "(): void"

expose:
    -   name: contentId
        description: The id of the expandable content, referenced by the header through aria-controls.

    -   name: headerId
        description: The id of the expandable header.

    -   name: isExpanded
        description: Whether the expandable is currently expanded.

    -   name: close
        description: Closes the expandable.

    -   name: open
        description: Opens the expandable.

    -   name: toggle
        description: Toggles the expandable.

requiredIcons:
    - minus
    - plus
---

# Expandable

This component shows a header with a label, and a body with additional content. Clicking the header opens or closes the body.

::: render
render=../../code/components/expandable/preview.vue
:::

::: tip
Use an [Expandable group](./group) to group multiple expandables.
:::

::: tip
Need the expandable to look like a pane instead of a row within one? Use an [Expandable pane](./pane).
:::

::: tip
The default header renders an accessible disclosure button with `aria-controls` and `aria-expanded` wired to the body region. When you provide a custom `header` slot, use the `headerId` and `contentId` slot props (also available on the `body` slot) to recreate this relationship on your own trigger element.
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic expandable.
example=../../code/components/expandable/basic.vue
:::

::: example Pane || An expandable within a pane.
example=../../code/components/expandable/pane.vue
:::

::: example Custom || Use the `header` slot to replace the header. The slot receives an `isExpanded` boolean and the `open`, `close` and `toggle` functions.
example=../../code/components/expandable/custom.vue
:::

## Used components

- [Icon](../icon)
