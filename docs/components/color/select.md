---
outline: deep

emits:
    -   name: update:model-value
        description: The updated selected color.
        type: [ string ]

props:
    -   name: model-value
        description: The selected color.
        type: string
        optional: true

    -   name: colors
        description: The default set of colors that are shown as options.
        type: string[]
        optional: true

    -   name: is-custom-allowed
        description: Adds a color picker that lets the user select a custom color.
        type: boolean
        optional: true

    -   name: disabled
        description: Disables the color select.
        type: boolean
        optional: true

requiredIcons:
    - check
    - ellipsis-h
---

# Color select

The color select lets users pick a color from a predefined set, or choose a custom color with the [Color picker](./picker) when `is-custom-allowed` is set.

::: render
render=../../code/components/color-select/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Simple || A color select with a set of predefined colors.
example=../../code/components/color-select/simple.vue
:::

::: example Custom || A color select that also lets the user pick a custom color.
example=../../code/components/color-select/custom.vue
:::

## Used components

- [Button](../button)
    - [Primary](../button/primary)
    - [Secondary](../button/secondary)
- Color
    - [Color picker](./picker)
- [Flyout](../flyout)
- [Icon](../icon)
- [Pane](../pane)
