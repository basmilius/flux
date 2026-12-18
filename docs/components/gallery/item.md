---
outline: deep

emits:
    -   name: delete
        description: Triggered when the item is deleted.
        type: [  ]

props:
    -   name: focal-point
        description: The focal point of the image.
        type: FluxFocalPointObject
        optional: true

    -   name: is-deletable
        description: If the gallery item can be deleted.
        type: boolean
        optional: true

    -   name: is-pending
        description: If the gallery item is pending.
        type: boolean
        optional: true

    -   name: src
        description: The URL of the image.
        type: string

requiredIcons:
    - xmark
---

# Gallery item

The gallery item is a single image within the gallery. Every item has the same size and aspect ratio, so the grid stays even.

::: render
render=../../code/components/gallery/item/preview.vue
:::

::: tip
This component is best used within a [Gallery](../gallery).
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic gallery item.
example=../../code/components/gallery/item/basic.vue
:::

::: example Pending || A gallery item that is pending.
example=../../code/components/gallery/item/pending.vue
:::

::: example Delete || A gallery item that can be deleted.
example=../../code/components/gallery/item/delete.vue
:::

## Used components
- [Focal point](../focal-point/image)
- [Icon](../icon)
