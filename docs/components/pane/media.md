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

The pane media shows an image within a pane, such as a photo, a thumbnail or a promotional graphic. The image fills the width of the pane, or sits a little in from its edge with `is-inset`.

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
