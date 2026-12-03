---
outline: deep

emits:
    -   name: update:model-value
        description: Triggered when the value is changed.
        type: [ DateTime | null ]

props:
    -   name: model-value
        description: The value.
        type: [ DateTime, null ]

    -   name: aria-label
        description: The accessible name of the date and the time input. Without it, they take the label of their form field or the header of their table column.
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

    -   name: is-condensed
        description: If the input is rendered at a reduced height.
        type: boolean
        optional: true

    -   name: is-hour-only
        description: Always round the time to whole hours.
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
        description: The maximum selectable date.
        type: DateTime
        optional: true

    -   name: min
        description: The minimum selectable date.
        type: DateTime
        optional: true

    -   name: name
        description: The name attribute of the underlying input element.
        type: string
        optional: true

    -   name: placeholder
        description: The placeholder that is visible in the form input.
        type: string
        optional: true

requiredIcons:
    - angle-left
    - angle-right
    - calendar
    - clock
---

# Date time

An input element designed for selecting dates and times, incorporating a dropdown interface with a calendar for ease of use. Provides support for configurable options such as minimum and maximum date ranges.

::: render
render=../../code/components/form/date-time/preview.vue
:::

::: info
When the field is still empty, picking a date or time starts from midnight rather than the current wall-clock time, so only the part you actually entered is applied. The complementary part defaults to `00:00` (or today's date) until you set it.
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic date time input.
example=../../code/components/form/date-time/basic.vue
:::

::: example Hour only || A date time input where the time is always rounded to whole hours.
example=../../code/components/form/date-time/hour-only.vue
:::

::: example Limited || A date time input constrained by a minimum and maximum value.
example=../../code/components/form/date-time/limited.vue
:::

::: example Disabled || A disabled date time input.
example=../../code/components/form/date-time/disabled.vue
:::

::: example Invalid || A date time input with an error message.
example=../../code/components/form/date-time/invalid.vue
:::

## Used components

- [Flyout](../flyout)
- [Date picker](../date-picker)
- [Form](../form)
    - [Input](./input)
    - [Input group](./input/group)
- [Button](../button)
    - [Secondary](../button/secondary)
- [Layout](../layout)
    - [Flex](../layout/flex/)
