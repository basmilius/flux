---
outline: deep

props:
    -   name: aspect-ratio
        description: The aspect ratio of the media, e.g. 16 / 9.
        type: number
        optional: true

    -   name: image-alt
        description: The alt tag for the image.
        type: string
        optional: true

    -   name: image-focal-point
        description: The focal point of the image.
        type: FluxFocalPointObject
        optional: true

    -   name: image-src
        description: The source of the image.
        type: string
        optional: true

    -   name: is-inset
        description: If the media should have some whitespace around it.
        type: boolean
        optional: true
---

# Pane media

The pane media is used to display an image element within a pane. It ensures the media is sized and positioned appropriately, maintaining a clean visual hierarchy. Pane media is helpful for panes that include supporting images, thumbnails, or promotional graphics.

::: render
render=../../code/components/pane/media/preview.vue
:::

<FrontmatterDocs/>

## Examples 

::: example Full || A media pane with a full image.
example=../../code/components/pane/media/full.vue
:::

::: example Inset || A media pane with whitespace around the media.
example=../../code/components/pane/media/inset.vue
:::

::: example Aspect ratio || Use `aspect-ratio` to control the shape of the media area.
example=../../code/components/pane/media/aspect-ratio.vue
:::

::: example Focal point || Use `image-focal-point` to keep the subject in frame when the media is cropped.
example=../../code/components/pane/media/focal-point.vue
:::
