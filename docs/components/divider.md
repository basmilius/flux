---
outline: deep

props:
    -   name: content-placement
        description: The placement of the content.
        type: [ '"start"', '"center"', '"end"' ]
        optional: true
        default: center

slots:
    -   name: default
        description: The content shown within the divider.
---

# Divider

This component is a horizontal line that divides content. The default slot places content on the line, and `content-placement` aligns it to the start, center or end.

For a plain vertical separation between inline elements, use [Separator](./separator) instead.

::: render
render=../code/components/divider/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Clear || A standalone divider.
example=../code/components/divider/clear.vue
:::

::: example Button || A divider with a button at the end.
example=../code/components/divider/button.vue
:::

::: example Icon || A divider with a centered icon.
example=../code/components/divider/icon.vue
:::
