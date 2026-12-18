---
outline: deep

emits:
    -   name: limit
        description: Triggered when the limit is changed.
        type: [ number ]

    -   name: navigate
        description: Triggered when the page changes.
        type: [ number ]

    -   name: update:page
        description: Triggered along with `navigate`, so the current page can be bound with `v-model:page`.
        type: [ number ]

    -   name: update:per-page
        description: Triggered along with `limit`, so the per-page limit can be bound with `v-model:per-page`.
        type: [ number ]

props:
    -   name: limits
        description: The different limits that are available.
        type: number[]
        optional: true
        default: [ 5, 10, 25, 50, 100 ]

    -   name: page
        description: The current page.
        type: number

    -   name: per-page
        description: The number of items per page.
        type: number

    -   name: total
        description: The total number of items.
        type: number
---

# Pagination bar

The pagination bar displays information about the current page of data and allows the user to change how many items are shown per page.

::: render
render=../../code/components/pagination/bar/preview.vue
:::

::: tip Empty data sets
When `total` is `0` the range readout shows `0` as its lower bound instead of `1`, so an empty result reads as `0–0 of 0` rather than implying a first item that does not exist.
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic pagination bar.
example=../../code/components/pagination/bar/basic.vue
:::

## Used components

- [Pagination](../pagination)
- [Layout](../layout)
    - [Spacer](../layout/spacer)
- [Form](../form)
    - [Select](../form/select)
