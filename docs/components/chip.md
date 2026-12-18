---
outline: deep

emits:
    -   name: click
        description: Triggered when the chip is clicked.
        type: [ MouseEvent ]

props:
    -   name: icon-leading
        description: The icon shown at the start of the chip.
        type: FluxIconName
        optional: true

    -   name: icon-trailing
        description: The icon shown at the end of the chip.
        type: FluxIconName
        optional: true

    -   name: is-selectable
        description: Indicates that the chip is selectable.
        type: boolean
        optional: true

    -   name: is-selected
        description: Indicates that the chip is selected.
        type: boolean
        optional: true

    -   name: label
        description: The label of the chip.
        type: string

requiredIcons:
    - circle-check
    - plus
---

# Chip

The chip shows a short label, with optional icons before and after it. It is a static element by default. Set `is-selectable` to turn it into a button with a selected state.

::: render
render=../code/components/chip/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example List || Place chips next to each other to create a list.
example=../code/components/chip/list.vue
:::

::: example Selectable || Use a selectable chip in a filter, for example.
example=../code/components/chip/selectable.vue
:::

## Used components

- [Icon](./icon)
