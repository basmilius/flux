---
outline: deep

props:
    -   name: lower
        description: The lowest tick value.
        type: number

    -   name: upper
        description: The highest tick value.
        type: number
---

# Ticks

The ticks component displays tick marks that show the scale of a slider track. It generates labeled major ticks and unlabeled minor ticks between the `lower` and `upper` bounds, and places them proportionally along the track.

::: render
render=../code/components/ticks/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic ticks track.
example=../code/components/ticks/basic.vue
:::
