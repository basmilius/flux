---
outline: deep

emits:
    -   name: click
        description: Triggered when the element is clicked.
        type: [ MouseEvent ]

    -   name: mouseenter
        description: Triggered when the mouse enters the element.
        type: [ MouseEvent ]

    -   name: mouseleave
        description: Triggered when the mouse leaves the element.
        type: [ MouseEvent ]

props:
    -   name: component-type
        description: Determines which HTML element or component is rendered.
        type: "'button' | 'link' | 'route' | 'none'"
        optional: true

    -   name: href
        description: URL for anchor elements.
        type: string
        optional: true

    -   name: rel
        description: The rel attribute for link elements.
        type: string
        optional: true

    -   name: target
        description: The target attribute for link elements.
        type: string
        optional: true

    -   name: to
        description: Vue Router navigation target.
        type: FluxTo
        optional: true

slots:
    -   name: default
        description: The content of the pressable element.
---

# Pressable

A polymorphic base component that renders as different element types based on the `component-type` prop. It can render as a Vue Router link, anchor tag, button, or div. Other Flux components, such as [Button](./button/), use it internally.

::: render
render=../code/components/pressable/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Route || Renders as a router-link for internal navigation with Vue Router.
example=../code/components/pressable/route.vue
:::

::: example Link || Renders as an anchor tag for external links.
example=../code/components/pressable/link.vue
:::

::: example Button || Renders as a button element for click actions.
example=../code/components/pressable/button.vue
:::
