---
outline: deep
---

# Editable table

An editable table turns each cell into the form field of the control inside it. `FluxEditableTable` renders a [Table](./table/) and `FluxEditableDataTable` renders a [Data table](./data-table). Both pass their props, events and slots on to that table.

::: render
render=../code/components/editable-table/preview.vue
:::

## Cells

A form control that is the direct child of a [cell](./table/cell) fills it. The table lines are its border, and its focus ring, hover and red error tint reach the edges of the cell.

The field takes over the inline padding of its cell, so its text starts where the column header starts. In the first and last column that padding is the edge padding of the table. Inside a pane it equals the pane padding, and in an application layout it is 18 pixels.

Each control gets its column header as its label through `aria-labelledby`. An `aria-label` on the control replaces it.

Set `error` on the [cell](./table/cell) to mark its control invalid. The cell turns red and shows the message in a tooltip on hover and focus. Screen readers read the message as the description of the control.

A row is 42 pixels high. A text area, or a tags input with many tags, makes it taller.

Buttons inside a field are 30 by 30 pixels with a border, 6 pixels from the top and bottom of the row. They end where the content of a normal cell ends, and so does the arrow of a select. The calendar of a date field, the clock of a time field and the stepper of a number input all work this way.

Toggles, checkboxes and other compact controls sit at the top of the cell, like any cell content. Each one is centered on the first line of 24 pixels, which puts it in the middle of a single-line row.

`FluxEditableTable` decides once, when it mounts, that its table is editable. A table inside one of its cells is a normal table.

## Controls

| Control | In a cell |
|---|---|
| [Input](./form/input/), [Number input](./form/number-input), [Text area](./form/text-area), [Tags input](./form/tags-input) | Fills the cell |
| [Select](./form/select/), [Combobox](./form/combobox), [Tree view select](./form/tree-view-select), [Time zone picker](./form/time-zone-picker) | Fills the cell, with a popup as wide as the cell |
| [Date](./form/date), [Date time](./form/date-time), [Date range](./form/date-range), [Time](./form/time-input) | Fills the cell |
| [Toggle](./form/toggle), [Checkbox](./form/checkbox/), [Radio](./form/radio/), [Rating](./form/rating) | On the first line. Set `align="center"` on the header to center them horizontally |
| [Slider](./form/slider/) | Spans the cell, with the track on the first line |
| [Quantity selector](./form/quantity-selector), [Segmented control](./segmented-control/) with `size="small"`, buttons | On the first line |
| [Drag handle](./table/drag-handle), [Table actions](./table/actions), badges, avatars, links | On the first line |

Checkbox groups, radio groups, tiles and the pin input hold several values per field, so they do not fit a cell. The date picker, color picker and drop zone are too large for one.

### A radio per row

Give the radios of a column the same `name` and `v-model` to pick one row, such as the featured session in the example inside a pane. The browser treats them as one group. The arrow keys move the selection, and Tab stops only at the selected radio.

## Examples

::: example Basic || An editable table with a text field and a select per row.
example=../code/components/editable-table/basic.vue
:::

::: example Inside a pane || The first and last column take the pane padding, and the fields line up with it. The rows can be dragged into a new order, one name shows an error and a radio per row picks the featured session.
example=../code/components/editable-table/sessions.vue
:::

::: example Controls || The other controls in an editable cell.
example=../code/components/editable-table/controls.vue
:::

::: example Data table || An editable data table with pages of four rows.
example=../code/components/editable-table/data-table.vue
:::

## Used components

- [Table](./table/)
- [Data table](./data-table)
