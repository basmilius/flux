---
outline: deep

emits:
    -   name: row-click
        description: Triggered when the row is activated by a click, or by pressing `Enter`/`Space` while the row is focused. Clicks and key presses that originate from an interactive element within the row (buttons, links, inputs) are ignored. The first argument is the index of the clicked cell (`cellIndex` of the `<td>`), or `-1` when the row is activated by keyboard.
        type: [ number, MouseEvent ]

props:
    -   name: color
        description: Tints the row to mark it, for example a row that failed (`danger`) or needs attention (`warning`). A row is not tinted by default. A selected row keeps its selected styling, even when a color is set.
        type: FluxColor
        optional: true

    -   name: drag-group
        description: Nests the row's `drag-id` in a level of its own. The row moves only among rows of the same group under the same parent, and the row above it takes it along. A group that isn't open yet nests under the draggable row above it. See [Drag handle](./drag-handle).
        type: "string | number"
        optional: true

    -   name: drag-id
        description: Lets the row be reordered with a [Drag handle](./drag-handle). The rows below it without a drag id, such as the children of a tree node, move along with it. So do the rows of a `drag-group` nested under it. The table emits `move` with this id.
        type: "string | number"
        optional: true

    -   name: href
        description: Makes the whole row a link to this URL. See `to`.
        type: string
        optional: true

    -   name: is-clickable
        description: Makes the row interactive by showing a pointer cursor and making it focusable so it can be activated with `Enter`/`Space`. Pair it with a `row-click` listener. Not needed with `to` or `href`.
        type: boolean
        optional: true

    -   name: is-hidden
        description: Hides the row while keeping it mounted. A hidden row leaves the tab order. This is how a data table hides the rows of a collapsed group in `hide` collapse mode.
        type: boolean
        optional: true

    -   name: is-selected
        description: Marks the row as selected, applying the selected styling.
        type: boolean
        optional: true

    -   name: link-label
        description: The accessible name of the row's link. The link itself has no text, so give it one whenever the row has `to` or `href`.
        type: string
        optional: true

    -   name: rel
        description: The `rel` of the row's link.
        type: string
        optional: true

    -   name: target
        description: The `target` of the row's link.
        type: string
        optional: true

    -   name: to
        description: Makes the whole row a link to this route. The cells are part of a real anchor, so a click, a modifier click (new tab), a middle click and the context menu all act on a link, and the browser shows the URL. Content in the cells still takes hover, so a tooltip on an icon shows. Buttons, inputs and links inside the row keep working and do not follow the row. A linked row is followed instead of clicked, so it does not emit `row-click`. A second, invisible anchor takes the row's place in the roving tab order.
        type: FluxTo
        optional: true

slots:
    -   name: default
        description: The content of the table row.
---

# Table row

The table row groups multiple cells together to form a single row of data. It organizes related information into a horizontal sequence, making it easy to scan and compare values across columns.

::: render
render=../../code/components/table/row/preview.vue
:::

::: warning
This component is best used within a [Table](../table).
:::

::: info Keyboard
Clickable rows form a single roving tab stop: `Tab` reaches the last-focused row, `ArrowUp`/`ArrowDown` move between clickable rows, `Home`/`End` jump to the first or last one, and `Enter`/`Space` activate the focused row. Interactive elements inside a row (buttons, links, inputs) keep their own place in the tab order. A linked row (`to` or `href`) moves this tab stop to its link, and `Enter` follows the link.
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic table row.
example=../../code/components/table/row/basic.vue
:::

::: example Clickable || A clickable row that emits `row-click`, while ignoring clicks on the button inside a cell.
example=../../code/components/table/row/clickable.vue
:::

::: example Linked || Use `to` or `href` to make the whole row a link. A cell with its own `to` or `href` links somewhere else. The button and the tooltip on the icon keep working.
example=../../code/components/table/row/linked.vue
:::

::: example Selected || Use `is-selected` to highlight a row as selected.
example=../../code/components/table/row/selected.vue
:::

::: example Colors || Use `color` to tint a row.
example=../../code/components/table/row/colors.vue
:::
