---
outline: deep

props:
    -   name: rows
        description: The number of content lines the grip centers on. Content up to this height centers the grip against itself, taller content keeps it in the middle of its first lines. In an editable table the grip stays on the first line.
        type: number
        optional: true
        default: 2

requiredIcons:
    - grip-lines
---

# Table drag handle

The table drag handle is a grip that reorders its row. Give the row a `drag-id`, put the handle at the start of its first cell and listen to `move` on the [Table](./). A [Tree cell](./tree-cell) adds the handle itself, before its marker.

In a row without a `drag-id`, the handle leaves an empty space as wide as the grip. The content after it lines up with the rows that can move. A table without any draggable row gets no space at all.

The grip centers on the content next to it, up to two lines high. A single line keeps it at the top of the cell, and a thumbnail or a name with a second line puts it in the middle. Taller content keeps it in the middle of the first two lines. Set `rows` to change that limit. A [Tree cell](./tree-cell) centers its content in the row, so its grip follows.

Rows without a `drag-id` belong to the draggable row above them and move with it. In a tree, give only the top-level rows a drag id. Each one moves with its children, and a drop on a child lands before or after the whole branch.

To reorder a deeper level as well, give its rows a `drag-group` on the [Row](./row). A row then moves only among the rows of its own group under the same parent. A category takes its products along, and a product stays inside its category. The drop indicator only shows where the row can land, and the arrow keys stop at the first and last sibling. `beforeRowId` always names a sibling, and is absent when the row moved to the end of its group.

The order of the rows defines the nesting. A row whose group isn't open yet nests under the draggable row above it. A row of a group that is open closes everything nested below it. Give each level its own group, because rows of one level that share a group with the level above them are treated as one flat list.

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

::: example Nested groups || Categories and their products both reorder, and a product stays inside its category. The products share the `product` drag group. The options have no drag id and move with their product.
example=../../code/components/table/drag-handle/nested.vue
:::

## Used components

- [Icon](../icon)
