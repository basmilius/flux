---
outline: deep

props:
    -   name: direction
        description: The direction of the separator.
        type: FluxDirection
        optional: true
        default: horizontal
---

# Separator

The separator is a line that divides content on a page. It runs horizontally or vertically, depending on the `direction` prop.

::: render
render=../code/components/separator/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Horizontal || A horizontal separator.
example=../code/components/separator/horizontal.vue
:::

::: example Vertical || A vertical separator.
example=../code/components/separator/vertical.vue
:::
