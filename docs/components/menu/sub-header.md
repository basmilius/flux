---
outline: deep

props:
    -   name: icon-leading
        description: Icon at the start of the sub header.
        type: FluxIconName
        optional: true

    -   name: icon-trailing
        description: Icon at the end of the sub header.
        type: FluxIconName
        optional: true

    -   name: label
        description: Label of the sub header.
        type: string
---

# Menu sub header

The menu sub header labels a section of a menu. It can show an icon before and after the label.

::: render
render=../../code/components/menu/sub-header/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Grouped
example=../../code/components/menu/sub-header/grouped.vue
:::

## Used components

- [Icon](../icon)
