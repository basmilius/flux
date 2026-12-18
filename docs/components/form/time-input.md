---
outline: deep

emits:
    -   name: update:model-value
        description: Triggered when the time changes, and with `null` when the input is cleared. A `DateTime` model gets a `DateTime` on the same date. Any other model gets an `HH:mm` string.
        type: [ "T | null" ]

    -   name: blur
        description: Triggered when the input loses focus.
        type: [ ]

    -   name: focus
        description: Triggered when the input receives focus.
        type: [ ]

props:
    -   name: model-value
        description: The time, as an `HH:mm` string or a `DateTime` whose date is kept. Type the model with `null`, since clearing the input sets it to `null`.
        type: [ "T | null" ]
        optional: true
        default: 'null'

    -   name: aria-label
        description: The accessible name of the input. Without it, the input takes the label of its form field or the header of its table column.
        type: string
        optional: true

    -   name: auto-complete
        description: Please refer to the HTMLInputElement documentation for examples of values that can be given here.
        type: FluxAutoCompleteType
        optional: true

    -   name: auto-focus
        description: Focus the input when the form is mounted.
        type: boolean
        optional: true

    -   name: disabled
        description: Disable the form input.
        type: boolean
        optional: true

    -   name: error
        description: Error message describing why the input is invalid. Sets aria-invalid and a red border.
        type: [ string, null ]
        optional: true

    -   name: is-date-time
        description: Makes an empty model a `DateTime` on today's date when a time is picked. A model that held a `DateTime` before stays one without it.
        type: boolean
        optional: true

    -   name: is-condensed
        description: If the input is rendered at a reduced height.
        type: boolean
        optional: true

    -   name: is-loading
        description: Shows a loading spinner inside the input.
        type: boolean
        optional: true

    -   name: is-readonly
        description: Make the form input read-only.
        type: boolean
        optional: true

    -   name: is-secondary
        description: If the field is secondary and is rendered in an alternative style.
        type: boolean
        optional: true

    -   name: max
        description: The latest selectable time, as an `HH:mm` string or a `DateTime`.
        type: [ string, DateTime ]
        optional: true

    -   name: min
        description: The earliest selectable time, as an `HH:mm` string or a `DateTime`.
        type: [ string, DateTime ]
        optional: true

    -   name: name
        description: The name attribute of the underlying input element.
        type: string
        optional: true

    -   name: placeholder
        description: The placeholder that is visible in the form input.
        type: string
        optional: true

    -   name: step
        description: The interval in minutes. The popup lists minutes at this interval, or every 5 minutes when the step is smaller.
        type: number
        optional: true
        default: 1

requiredIcons:
    - clock
---

# Time input

An input for a time of day. Type the time, or open the popup next to it and pick an hour and a minute. The input follows the 12 or 24 hour clock of the browser's locale, and so do the hours in the popup.

::: render
render=../../code/components/form/time-input/preview.vue
:::

The value is an `HH:mm` string. Bind a `DateTime` to change only the time of that date. Clearing the input sets the model to `null`, and the next time you pick goes on the date the model had. Set `is-date-time` when the model starts empty and must become a `DateTime`; it then gets today's date.

::: info Keyboard
The input is a native time input, so the arrow keys change the part under the caret. In the popup the arrow keys move through the hours or the minutes, Tab moves between both lists, and picking a minute closes the popup.
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic time input.
example=../../code/components/form/time-input/basic.vue
:::

::: example Limited || A time input between 09:00 and 17:00 in steps of 15 minutes. The popup disables the hours outside that range.
example=../../code/components/form/time-input/limited.vue
:::

::: example Date and time || A time input that changes the time of a `DateTime` and keeps its date.
example=../../code/components/form/time-input/date-time.vue
:::

::: example Disabled and read-only || A disabled time input and a read-only one. Neither opens the popup.
example=../../code/components/form/time-input/disabled.vue
:::

::: example Invalid || A time input in a form field with an error message.
example=../../code/components/form/time-input/invalid.vue
:::

## Used components

- [Flyout](../flyout)
- [Menu](../menu/)
- [Form](../form)
    - [Input](./input)
    - [Input group](./input/group)
- [Button](../button)
    - [Secondary](../button/secondary)
