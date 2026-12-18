---
outline: deep

slots:
    -   name: default
        description: The content of the timeline.
---

# Timeline

The timeline displays a sequence of events or steps. It is the parent of every [Timeline item](./item), and draws the line that connects their markers.

::: render
render=../../code/components/timeline/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic timeline.
example=../../code/components/timeline/basic.vue
:::

::: example Pane || A timeline inside a pane.
example=../../code/components/timeline/pane.vue
:::
