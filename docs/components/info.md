---
outline: deep

props:
    -   name: color
        description: The color of the info message.
        type: FluxColor
        optional: true

    -   name: icon
        description: The icon to display.
        type: FluxIconName
        optional: true

slots:
    -   name: default
        description: The content to display.
---

# Info

The info component displays a short message that gives the user context or guidance.

::: render
render=../code/components/info/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic info display.
example=../code/components/info/basic.vue
:::

::: example Multiple || Multiple info messages in a stack.
example=../code/components/info/multiple.vue
:::

::: example Colors || Use the `color` prop to convey intent.
example=../code/components/info/colors.vue
:::

## Used components

- [Icon](./icon)
