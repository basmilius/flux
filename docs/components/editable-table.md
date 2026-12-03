---
outline: deep
---

# Editable table

An editable table turns each cell into the form field of the control inside it. Use `FluxEditableTable` where you would use a [Table](./table/) and `FluxEditableDataTable` where you would use a [Data table](./data-table). Both take the same props, events and slots as the table they wrap.

::: render
render=../code/components/editable-table/basic.vue
:::

## How a cell behaves

- **Fields fill the cell.** A form control that is the direct child of a [cell](./table/cell) fills it without a border; the table lines are its border. Its focus ring, hover and invalid tint reach the edges of the cell, also in the first and last column.
- **Text lines up with the header.** The field takes over the inline padding of its cell, including the larger padding of the edge columns in a pane or an application layout.
- **The column header is the label.** Each control is labelled by its column header through `aria-labelledby`, unless it has an `aria-label` of its own.
- **Errors go on the cell.** Set `error` on the [cell](./table/cell): the cell turns red, shows the message in a tooltip on hover and focus, and describes its control with it.
- **One row height.** A row is 42 pixels. A text area or a tags input with many tags may grow it.
- **Buttons inside a field** (the calendar of a date field, the stepper of a number input) are bordered 30 by 30 pixel buttons, inset by 6 pixels.
- **Compact controls stay at the top**, like the content of any cell, centered on the first line. In a single-line row they sit in the middle.

The editable mode belongs to the component, so a table cannot switch between editable and read-only while it is mounted. A table nested in an editable cell is a normal table again.

## Controls

| Control | In a cell |
|---|---|
| [Input](./form/input/), [Number input](./form/number-input), [Text area](./form/text-area), [Tags input](./form/tags-input) | Fills the cell |
| [Select](./form/select/), [Combobox](./form/combobox), [Tree view select](./form/tree-view-select), [Time zone picker](./form/time-zone-picker) | Fills the cell; the popup is as wide as the cell |
| [Date](./form/date), [Date and time](./form/date-time), [Date range](./form/date-range) | Fills the cell |
| [Toggle](./form/toggle), [Checkbox](./form/checkbox/), [Radio](./form/radio/), [Rating](./form/rating) | On the first line; center them horizontally with `align="center"` on the header |
| [Slider](./form/slider/) | Fills the width, track on the first line |
| [Quantity selector](./form/quantity-selector), [Segmented control](./segmented-control/) with `size="small"`, buttons | On the first line |
| [Drag handle](./table/drag-handle), [Table actions](./table/actions), badges, avatars, links | On the first line |

Controls with several options per field (checkbox groups, radio groups, tiles, pin input) and large pickers (date picker, color picker, drop zone) do not fit a cell.

### A radio per row

A radio group cannot wrap a single column across rows. Give the radios the same `name` and `v-model` instead, as in the featured column above. They form one group: the browser moves the selection with the arrow keys and keeps only the selected radio in the tab order.

## Examples

::: example Controls || The other controls that fill an editable cell or sit on its first line.
example=../code/components/editable-table/controls.vue
:::

::: example Data table || An editable data table with pagination.
example=../code/components/editable-table/data-table.vue
:::

::: example Without a pane || An editable table outside a pane, where the edge columns keep the normal cell padding.
example=../code/components/editable-table/plain.vue
:::
