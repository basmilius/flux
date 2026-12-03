---
outline: deep

requiredIcons:
    - grip-lines
---

# Table drag handle

The table drag handle is a grip that reorders its row. Give the row a `drag-id`, put the handle at the start of its first cell and listen to `move` on the [Table](./). A [Tree cell](./tree-cell) adds the handle itself, before its marker.

In a row without a `drag-id`, the handle leaves an empty space as wide as the grip. The content after it lines up with the rows that can move. A table without any draggable row gets no space at all.

Rows without a `drag-id` belong to the draggable row above them and move with it. In a tree, give only the top-level rows a drag id. Each one moves with its children, and a drop on a child lands before or after the whole branch.

::: render
render=../../code/components/table/drag-handle/preview.vue
:::

::: tip Keyboard
Focus a handle and press `Space` or `Enter` to grab the row. The arrow keys move it up and down, `Space` or `Enter` drops it and `Escape` puts it back where it started. Every arrow key emits `move`, so a grabbed row moves as you press.
:::

::: warning
The table never reorders its rows. Handle `move` by moving the item in your own data.
:::

<FrontmatterDocs/>

## Examples

::: example Flat table || Rows that reorder by the grip at the start of their first cell.
example=../../code/components/table/drag-handle/flat.vue
:::

::: example Reorderable tree || Groups that reorder with their children, while the children themselves stay put. The tree cell places the grip.
example=../../code/components/table/drag-handle/tree.vue
:::

## Used components

- [Icon](../icon)
