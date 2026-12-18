---
outline: deep

props:
    -   name: aspect-ratio
        description: The aspect ratio, can be a formula such as "16 / 9".
        type: number

    -   name: tag
        description: The HTML tag to use for the aspect ratio container.
        type: keyof HTMLElementTagNameMap
        optional: true
        default: div

slots:
    -   name: default
        description: The contents of the element.
---

# Aspect ratio

A layout component that keeps its content at a fixed aspect ratio, whatever its width. Use it for embedded media and for responsive elements that have to keep their shape.

::: render
render=../../code/components/layout/aspect-ratio/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic aspect ratio.
example=../../code/components/layout/aspect-ratio/basic.vue
:::

::: example Video placeholder || A 16:9 placeholder commonly used for video thumbnails.
example=../../code/components/layout/aspect-ratio/video.vue
:::
