---
outline: deep

props:
    -   name: floating-mode
        description: The placement of the toolbar.
        type: [ '"free"', '"top-start"', '"top-end"', '"bottom-start"', '"bottom-end"' ]
        optional: true

slots:
    -   name: default
        description: The toolbar content.
---

# Toolbar

The toolbar holds the actions that belong to a certain context, such as the actions of each product in a stack of products. It can contain groups, buttons and separators.

The toolbar renders with `role="toolbar"` and manages a horizontal focus zone: its focusable controls are reachable with the arrow keys as a single tab stop. Provide an `aria-label` to give it an accessible name.

::: render
render=../../code/components/toolbar/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic toolbar.
example=../../code/components/toolbar/basic.vue
:::

::: example Standalone || A standalone text-formatting toolbar with multiple action groups.
example=../../code/components/toolbar/standalone.vue
:::

::: example In a pane || A flat toolbar placed between a pane header and its body acts as a context bar for the content below.
example=../../code/components/toolbar/in-pane.vue
:::

## Used components

- [Layout](../layout)
    - [Flex](../layout/flex/)
