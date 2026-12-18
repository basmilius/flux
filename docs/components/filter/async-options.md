---
outline: deep

emits:
    -   name: update:search-query
        description: Triggered when the search query changes.
        type: [ string ]

props:
    -   name: default-value
        description: The value the filter starts with when the filter state has none for it, and the value a reset returns to.
        type: FluxFilterValue
        optional: true

    -   name: disabled
        description: Disables the filter's button in a filter bar.
        type: boolean
        optional: true

    -   name: fetch-options
        description: A function that returns the option objects based on the selected value.
        type: "(ids: FluxFilterValue[]) => Promise<FluxFilterOptionRow[]>"

    -   name: fetch-relevant
        description: A function that returns the relevant options.
        type: "() => Promise<FluxFilterOptionRow[]>"

    -   name: fetch-search
        description: A function that returns the options based on the search query.
        type: "(searchQuery: string) => Promise<FluxFilterOptionRow[]>"

    -   name: icon
        description: The icon of the filter.
        type: FluxIconName
        optional: true

    -   name: label
        description: The label of the filter.
        type: string

    -   name: name
        description: The name of the filter within the filter state.
        type: string

    -   name: search-query
        description: The current search query. Use `v-model:search-query` to control or observe the search input.
        type: string
        optional: true

    -   name: search-placeholder
        description: The placeholder to show in the search bar.
        type: string
        optional: true

requiredIcons:
    - magnifying-glass
    - circle-check
---

# Filter options (async)

The async options filter lets users pick multiple options from a set that is fetched on demand. It writes the selection to the filter state automatically.

::: render
render=../../code/components/filter/async-options/preview.vue
:::

::: warning
This component can only be used within a [Filter](./index).
:::

<FrontmatterDocs/>

## Snippet

::: code-group

<<< @/code/components/filter/async-options/snippet.vue [FilterAsyncOptions.vue]

:::

## Used components

- [Form](../form)
    - [Input](../form/input)
- [Menu](../menu)
    - [Group](../menu/group)
    - [Item](../menu/item)
    - [Sub header](../menu/sub-header)
