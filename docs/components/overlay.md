---
outline: deep

emits:
    -   name: close
        description: Triggered when the overlay asks to be closed with the escape key. Only emitted when is-closeable is set.
        type: [ ]

props:
    -   name: is-closeable
        description: If the overlay is closeable with the escape key.
        type: boolean
        optional: true
        default: 'false'

    -   name: size
        description: The size of the overlay.
        type: FluxSize
        optional: true
        default: small

slots:
    -   name: default
        description: The content of the overlay. Use a v-if on it to control its visibility.
---

# Overlay

An overlay shows content or options that are too large to keep on the page, usually behind a button. The content animates in on top of the document and blocks the rest of the interface.

::: render
render=../code/components/overlay/preview.vue
:::

::: warning Requires FluxRoot
This overlay renders through a parent [`<FluxRoot>`](./root). Without one in your app, nothing appears and no error is thrown.
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic overlay.
example=../code/components/overlay/basic.vue
:::

::: example Tabs || An overlay with a sticky header and tab bar.
example=../code/components/overlay/tabs.vue
:::

::: example Re-authentication || A re-authentication overlay.
example=../code/components/overlay/authenticate.vue
:::

## Router-driven

Pair the overlay with [Vue Router](../guide/introduction/installation/vue-router) to open it through navigation. Define an `overlay` named view on every route that should appear inside the overlay, and render a single `<RouterView name="overlay"/>` from your top-level layout.

The layout watches `route.matched` for the first record that exposes the `overlay` view. When such a record is matched the `<RouterView>` renders inside the overlay; otherwise the overlay stays empty and the transition closes it.

::: code-group

<<< @/code/components/overlay/with-router/layout.vue [Layout.vue]
<<< @/code/components/overlay/with-router/router.ts [router.ts]

:::

::: tip
Push to one of the named routes (e.g. `router.push({name: 'projects-create'})`) to open the overlay, and call `router.back()` from inside the overlay to close it. This keeps the URL in sync with what's on screen and makes the overlay deep-linkable.
:::
