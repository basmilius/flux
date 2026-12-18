---
outline: deep

props:
    -   name: default-value
        description: The value the filter starts with when the filter state has none for it, and the value a reset returns to.
        type: FluxFilterValue
        optional: true

    -   name: disabled
        description: Disables the filter's button in a filter bar.
        type: boolean
        optional: true

    -   name: icon
        description: The icon of the filter.
        type: FluxIconName
        optional: true

    -   name: label
        description: The label of the filter.
        type: string

    -   name: max
        description: The maximum date that can be selected.
        type: DateTime
        optional: true

    -   name: min
        description: The minimum date that can be selected.
        type: DateTime
        optional: true

    -   name: name
        description: The name of the filter within the filter state.
        type: string
---

# Filter date

The date filter lets users pick a single date, honoring the configured minimum and maximum. It writes the selection to the filter state automatically.

::: render
render=../../code/components/filter/date/preview.vue
:::

::: warning
This component can only be used within a [Filter](./index).
:::

<FrontmatterDocs/>

## Snippet

::: code-group

<<< @/code/components/filter/date/snippet.vue [FilterDate.vue]

:::

## Used components

- [Date picker](../date-picker)
