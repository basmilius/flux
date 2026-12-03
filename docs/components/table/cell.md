---
outline: deep

props:
    -   name: align
        description: Horizontal alignment of the cell content. Use `end` for numeric columns. When unset, the cell inherits the `align` of its column's header.
        type: [ '"start"', '"center"', '"end"' ]
        optional: true

    -   name: colspan
        description: Number of columns the cell spans. A spanning cell does not derive formatting or pinning from a column.
        type: number
        optional: true

    -   name: content-direction
        description: The direction of the content.
        type: [ '"column"', '"row"' ]
        optional: true
        default: row

    -   name: content-gap
        description: The gap between items inside the cell content (in pixels).
        type: number
        optional: true

    -   name: error
        description: The validation error of the control in the cell, in an [Editable table](../editable-table). The cell turns red, shows the error in a tooltip on hover and focus, and describes its control with it for assistive technologies.
        type: [ 'string | null' ]
        optional: true

    -   name: href
        description: Makes the cell a link to this URL. See `to`.
        type: string
        optional: true

    -   name: is-numeric
        description: Renders the cell content with tabular (monospaced) figures. Use for numeric columns so digits align vertically. Combine with `align` set to `end` for right-aligned numbers. Also inherited from the column's header, which is preferred for whole columns.
        type: boolean
        optional: true

    -   name: link-label
        description: The accessible name of the cell's link, which has no text of its own.
        type: string
        optional: true

    -   name: no-wrap
        description: Keeps the cell content on a single line. Useful for cells in an `is-shrinking` column whose value would otherwise wrap. Also inherited from the column's header, which is preferred for whole columns.
        type: boolean
        optional: true

    -   name: pinned
        description: Overrides the pinning of the cell. By default the cell follows the `pinned` prop of its column's header, so this is only needed for spanning cells or when the table has no headers. Spanning cells (`colspan`) never derive pinning from their column.
        type: [ 'boolean', '"start"', '"end"' ]
        optional: true

    -   name: rel
        description: The `rel` of the cell's link.
        type: string
        optional: true

    -   name: rowspan
        description: Number of rows the cell spans. Omit the covered cells in the following rows, like a spanning `<td rowspan>`. Not supported in tables with clickable rows, whose focusable row keeps a single-row box. Cells in the rows below a rowspan may not resolve their column's formatting or pinning; set `align` or `pinned` on them explicitly when needed.
        type: number
        optional: true

    -   name: target
        description: The `target` of the cell's link.
        type: string
        optional: true

    -   name: to
        description: Makes the cell a link to this route, with an invisible anchor over the cell. In a row with its own `to` or `href`, the cell links somewhere else than the row, for example a count that opens its own view. Buttons and links inside the cell keep working.
        type: FluxTo
        optional: true

    -   name: vertical-align
        description: Vertical alignment of the cell content within the row. The cell always fills the height of its row, so this decides where the content sits when another cell in the row is taller. When unset, the cell inherits the `vertical-align` of its column's header.
        type: [ '"start"', '"center"', '"end"' ]
        optional: true

slots:
    -   name: default
        description: The slot for the cell content.

    -   name: content
        description: The slot for the cell content, use this one when you want to customize the cell design.
---

# Table cell

The table cell represents a single cell within the table. It holds individual pieces of data, ensuring information is displayed clearly and consistently across the table's layout.

::: render
render=../../code/components/table/cell/preview.vue
:::

::: warning
This component is best used within a [Row](../table/row).
:::

::: info Column formatting
`align`, `vertical-align`, `is-numeric` and `no-wrap` set on the column's [Header](./header) apply to every cell in that column. A cell's own `align` or `vertical-align` overrides the inherited value. Spanning cells (`colspan`) never inherit column formatting, and cells in the rows below a `rowspan` may resolve the wrong column, so set their formatting explicitly when it matters.
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic table cell.
example=../../code/components/table/cell/basic.vue
:::

::: example Column || A column table cell.
example=../../code/components/table/cell/column.vue
:::

::: example Vertical align || Long notes make the row taller than its neighbors. The version and notes columns keep their content at the top, the status column is centered through its header, and the author cell aligns itself to the bottom.
example=../../code/components/table/cell/vertical-align.vue
:::

::: example Custom || A table cell with a custom design.
example=../../code/components/table/cell/content.vue
:::

::: example Pinned || A headerless table whose first and last cells pin themselves through the `pinned` override.
example=../../code/components/table/cell/pinned.vue
:::
