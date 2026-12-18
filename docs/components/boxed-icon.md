---
outline: deep

props:
    -   name: name
        description: The name of the icon to use.
        type: FluxIconName

    -   name: color
        description: The color used for the box.
        type: FluxColor
        optional: true

    -   name: is-rounded
        description: Renders the box as a circle instead of a rounded square.
        type: boolean
        optional: true

    -   name: size
        description: The size of the box in pixels. The icon is half that size.
        type: number
        optional: true
---

# Boxed icon

This component displays a single Font Awesome icon in a box.

::: render
render=../code/components/boxed-icon/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Standalone
example=../code/components/boxed-icon/standalone.vue
:::

::: example Rounded || Set `is-rounded` to draw the box as a circle.
example=../code/components/boxed-icon/rounded.vue
:::

::: example Pane
example=../code/components/boxed-icon/pane.vue
:::

## Used components

- [Icon](./icon)
