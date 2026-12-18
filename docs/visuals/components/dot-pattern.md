---
outline: deep

props:
    -   name: width
        description: The width of each cell.
        type: number
        default: 16
        optional: true

    -   name: height
        description: The height of each cell.
        type: number
        default: 16
        optional: true

    -   name: cr
        description: The radius of each dot.
        type: number
        default: 1
        optional: true

    -   name: cx
        description: The center-x of each dot.
        type: number
        default: 1
        optional: true

    -   name: cy
        description: The center-y of each dot.
        type: number
        default: 1
        optional: true

    -   name: has-glow
        description: Light up the pattern with the primary color around the cursor.
        type: boolean
        default: false
        optional: true
---

# Dot pattern

A customizable SVG-based dot pattern component that can seamlessly fill any container. Adjust properties like dot size and positioning, ideal for backgrounds and overlays.

::: render
render=../../code/visuals/dot-pattern/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Free || When used freely, the dot pattern fills the parent container.
example=../../code/visuals/dot-pattern/free.vue
:::

::: example Glow || With `has-glow` enabled, the pattern lights up around the cursor as it moves across the container, while the rest stays dimmed.
example=../../code/visuals/dot-pattern/glow.vue
:::
