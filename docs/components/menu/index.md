---
outline: deep

props:
    -   name: is-large
        description: Enables a larger mode for the menu.
        type: boolean
        optional: true

    -   name: is-persistent
        description: When enabled, clicking any item inside this menu keeps it (or its hosting flyout) open instead of closing it. Defaults to false; individual items can also opt in via their own is-persistent.
        type: boolean
        optional: true

slots:
    -   name: default
        description: The content of the menu.
---

# Menu

The menu is the container that every other menu component goes in. It stacks its child elements vertically, which suits side navigations and flyout menus.

It renders with `role="menu"` and handles keyboard navigation between the items. Custom content is allowed inside it; place interactive components in a [Menu pane](./pane) or [Menu control](./control).

::: render
render=../../code/components/menu/container/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic menu that consists of a few items.
example=../../code/components/menu/container/basic.vue
:::

::: example Pane || Place a menu directly inside a Pane to create a contained menu.
example=../../code/components/menu/container/pane.vue
:::
