---
outline: deep

props:
    -   name: is-controlled
        description: Allows the group to be controlled through the v-model:is-expanded of each expandable.
        type: boolean
        optional: true

slots:
    -   name: default
        description: Expandables that should be part of the group.
---

# Expandable group

This component groups multiple [Expandables](../expandable) and keeps at most one of them open. Opening an expandable closes the others. The first item in an uncontrolled group opens by default.

::: render
render=../../code/components/expandable/group/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Default || Opening one expandable closes the others.
example=../../code/components/expandable/group/default.vue
:::

::: example Pane || Grouped expandables within a pane.
example=../../code/components/expandable/group/pane.vue
:::
