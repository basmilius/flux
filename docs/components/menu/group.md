---
outline: deep

props:
    -   name: is-horizontal
        description: Indicates that the items should flow horizontally.
        type: boolean
        optional: true

slots:
    -   name: default
        description: The content of the group.
---

# Menu group

The menu group is a container for related menu items. It stacks them vertically by default and places them next to each other when `is-horizontal` is set.

::: render
render=../../code/components/menu/group/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Vertical || Vertical groups are for combining menu items that share context.
example=../../code/components/menu/group/vertical.vue
:::

::: example Horizontal || Horizontal groups suit menu items that together form a single state, such as text alignment.
example=../../code/components/menu/group/horizontal.vue
:::

::: example Separated || Groups divided by a separator.
example=../../code/components/menu/group/separated.vue
:::

::: example Both || A menu can contain both horizontal and vertical groups.
example=../../code/components/menu/group/both.vue
:::
