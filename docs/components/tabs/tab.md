---
outline: deep

props:
    -   name: icon
        description: The icon of the tab.
        type: FluxIconName
        optional: true

    -   name: label
        description: The label of the tab.
        type: string
        optional: true

slots:
    -   name: default
        description: The content of the tab.
---

# Tab

A tab is a single view within [Tabs](../tabs). Its `icon` and `label` appear in the tab bar, and its content shows while the tab is selected.

::: render
render=../../code/components/tabs/tab/preview.vue
:::

::: warning
This component is best used within [Tabs](../tabs). The icon and label props are not rendered without it.
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic tab.
example=../../code/components/tabs/tab/basic.vue
:::
