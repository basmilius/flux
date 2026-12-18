---
outline: deep

props:
    -   name: size
        description: The size of the spacing. This value is not the actual size, but a reference to it.
        type: [ 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17 ]
---

# Spacing

The spacing component adds a div with a predefined size to its parent flex container. It works in both column and row flex containers. Spacings are invisible. The examples on this page make them visible.

::: render
render=../../code/components/layout/spacing/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: tip
The class `spacing-example` is used in the documentation to display the columns.
:::

::: example Horizontal || A horizontal spacing.
example=../../code/components/layout/spacing/horizontal.vue
:::

::: example Vertical || A vertical spacing.
example=../../code/components/layout/spacing/vertical.vue
:::
