---
outline: deep

emits:
    -   name: navigate
        description: Triggered when the page changes.
        type: [ number ]

    -   name: update:page
        description: Triggered along with `navigate`, so the current page can be bound with `v-model:page`.
        type: [ number ]

props:
    -   name: has-arrows
        description: If the navigation arrows should be enabled.
        type: boolean
        optional: true

    -   name: is-compact
        description: If the pagination should be compact.
        type: boolean
        optional: true

    -   name: page
        description: The current page.
        type: number

    -   name: per-page
        description: The number of items per page.
        type: number

    -   name: total
        description: The total number of items.
        type: number

requiredIcons:
    - angle-left
    - angle-right
    - ellipsis
---

# Pagination

The pagination shows the pages of paginated content. It decides which page numbers to show and which to hide.

::: render
render=../../code/components/pagination/preview.vue
:::

::: info Ellipsis behavior
Hidden pages are collapsed into a non-interactive ellipsis (`…`), which is hidden from assistive technologies via `aria-hidden`. A gap is only collapsed when at least two pages are hidden; a single hidden page is rendered directly, since an ellipsis would take up the same space as the page it replaces. In compact mode the current page button is labeled for screen readers.
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic pagination.
example=../../code/components/pagination/basic.vue
:::

::: example Compact || A compact pagination.
example=../../code/components/pagination/compact.vue
:::

## Used components

- [Icon](../icon)
