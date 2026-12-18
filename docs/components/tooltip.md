---
outline: deep

props:
    -   name: direction
        description: The direction of the tooltip.
        type: [ '"horizontal"', '"vertical"' ]
        optional: true
        default: vertical

    -   name: content
        description: The content of the tooltip.
        type: string
        optional: true

slots:
    -   name: default
        description: The element the tooltip is attached to.

    -   name: content
        description: The content of the tooltip.
---

# Tooltip

The tooltip displays additional information when the user hovers an element or reaches it with the keyboard. It tries to stay within the viewport. Use the `content` slot when the content is more than plain text.

::: render
render=../code/components/tooltip/preview.vue
:::

::: warning Requires FluxRoot
This tooltip renders through a parent [`<FluxRoot>`](./root). Without one in your app, nothing appears and no error is thrown.
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic tooltip.
example=../code/components/tooltip/basic.vue
:::

::: example Content || A tooltip that uses the content slot.
example=../code/components/tooltip/content.vue
:::
