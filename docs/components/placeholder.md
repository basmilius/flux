---
outline: deep

emits:
    -   name: click
        description: Triggered when the placeholder is clicked.
        type: [ MouseEvent ]

props:
    -   name: icon
        description: The icon that is used within the placeholder.
        type: FluxIconName
        optional: true

    -   name: is-button
        description: If the placeholder is a button.
        type: boolean
        optional: true

    -   name: message
        description: The message in the placeholder.
        type: string
        optional: true

    -   name: title
        description: The title in the placeholder.
        type: string
        optional: true

    -   name: variant
        description: The variant of the placeholder.
        type: [ '"extended"', '"simple"', '"small"' ]
        optional: true
        default: extended

slots:
    -   name: default
        description: The content of the placeholder.
---

# Placeholder

A placeholder fills a spot where there is no content yet. It shows an icon, a title and a message that tells the user what is missing or what to do next.

::: render
render=../code/components/placeholder/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic placeholder.
example=../code/components/placeholder/basic.vue
:::

::: example Clickable || A placeholder that can be clicked.
example=../code/components/placeholder/clickable.vue
:::

::: example Button || A placeholder with a custom button inside.
example=../code/components/placeholder/button.vue
:::

## Used components

- [Icon](./icon)
