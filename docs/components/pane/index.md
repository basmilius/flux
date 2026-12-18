---
outline: deep

props:
    -   name: is-loading
        description: If the pane is in a loading state.
        type: boolean
        optional: true

    -   name: tag
        description: The tag of the pane.
        type: string
        optional: true

    -   name: variant
        description: The variant of the pane.
        type: [ '"default"', '"flat"', '"well"' ]
        optional: true
        default: default

slots:
    -   name: default
        description: The content of the pane.

    -   name: loader
        description: The loader of the pane.
---

# Pane

A pane is a container that sets its content apart from the rest of the interface. Build one from the other pane components, such as a [header](./header), [body](./body) and [footer](./footer).

::: render
render=../../code/components/pane/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic pane.
example=../../code/components/pane/basic.vue
:::

::: example Loading || A pane with a loading state.
example=../../code/components/pane/loading.vue
:::

::: example Tag || A pane with a tag.
example=../../code/components/pane/tag.vue
:::

## Used components

- [Spinner](../spinner)
