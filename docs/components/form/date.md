---
outline: deep

emits:
    -   name: update:model-value
        description: Triggered when the value is changed.
        type: [ DateTime | null ]
        
    -   name: blur
        description: Triggered when the input loses focus.
        type: [ ]
        
    -   name: focus
        description: Triggered when the input receives focus.
        type: [ ]

props:
    -   name: model-value
        description: The value.
        type: [ DateTime, null ]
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
---

# Date

An input element designed for selecting dates, incorporating a dropdown interface with a calendar for ease of use. Provides support for configurable options such as minimum and maximum date ranges.

::: render
render=../../code/components/form/date/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic date input.
example=../../code/components/form/date/basic.vue
:::

::: example Limited || A date input with a minimal and maximum value.
example=../../code/components/form/date/limited.vue
:::

::: example Disabled || A disabled date input.
example=../../code/components/form/date/disabled.vue
:::

::: example Invalid || A date input with an error message.
example=../../code/components/form/date/invalid.vue
:::

## Used components

- [Flyout](../flyout)
- [Date picker](../date-picker)
- [Form](../form)
    - [Input](./input)
    - [Input group](./input/group)
- [Button](../button)
    - [Secondary](../button/secondary)
