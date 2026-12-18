---
outline: deep

props:
    -   name: animated-colors
        description: The colors of the glowing effect. Accepts any CSS color, including tokens such as var(--primary-solid). The first one also tints the border.
        type: string[]

    -   name: animated-opacity
        description: The global opacity level of the animation.
        type: number
        optional: true

    -   name: animated-seed
        description: The randomizer seed of the animation.
        type: number
        optional: true

    -   name: aspect-ratio
        description: The aspect ratio of the illustration.
        type: number
        optional: true
        default: 16 / 9

    -   name: is-masked
        description: If the illustration should fade away in the background.
        type: boolean
        optional: true

slots:
    -   name: default
        description: The content within the illustration pane.

    -   name: controlled
        description: The controlled illustration content.
---

# Pane illustration

The pane illustration places a visual illustration within a pane, often in feature or onboarding-style cards. Illustrations are created outside of Flux and brought into the pane to add personality.

::: render
render=../../code/visuals/pane-illustration/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic pane illustration.
example=../../code/visuals/pane-illustration/basic.vue
:::

## Used components

- [Visuals](../)
    - [Grid pattern](./grid-pattern)
    - [Animated colors](./animated-colors)
