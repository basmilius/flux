---
outline: deep

slots:
    -   name: default
        description: The content of the toolbar group.
---

# Toolbar group

The toolbar group keeps related actions within a toolbar together.

The group renders with `role="group"`. Provide an `aria-label` to give the grouped controls an accessible name.

::: render
render=../../code/components/toolbar/group/preview.vue
:::

::: tip
The toolbar group is a horizontal [Flex](../layout/flex/) with a gap of 3 pixels.
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic toolbar group.
example=../../code/components/toolbar/group/basic.vue
:::

## Used components

- [Layout](../layout)
    - [Flex](../layout/flex/)
