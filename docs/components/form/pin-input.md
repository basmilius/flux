---
outline: deep

emits:
    -   name: update:model-value
        description: Triggered when the value is changed.
        type: [ string ]

    -   name: blur
        description: Triggered when focus leaves the fields.
        type: [ ]

    -   name: focus
        description: Triggered when focus enters the fields.
        type: [ ]

props:
    -   name: model-value
        description: The value of the input.
        type: string
        optional: true

    -   name: aria-label
        description: An accessible label for the group of pin fields, announced by assistive technology.
        type: string
        optional: true

    -   name: auto-complete
        description: Please refer to the HTMLInputElement documentation for examples of values that can be given here.
        type: FluxAutoCompleteType
        optional: true
        default: one-time-code
        
    -   name: auto-focus
        description: Focus the input when the form is mounted.
        type: boolean
        optional: true
        
    -   name: disabled
        description: If the input is disabled.
        type: boolean
        optional: true

    -   name: error
        description: Error message describing why the input is invalid. Sets aria-invalid and a red border.
        type: [ string, null ]
        optional: true

    -   name: is-private
        description: If the input is private.
        type: boolean
        optional: true

    -   name: is-readonly
        description: If the input is readonly.
        type: boolean
        optional: true

    -   name: max-length
        description: The maximum value length of the input.
        type: number
        optional: true
        default: 6

    -   name: name
        description: The name of the field, rendered as a hidden input with the whole code for form submission.
        type: string
        optional: true
---

# PIN input

The PIN input renders a fixed number of single-character boxes for entering a PIN-like value, such as a TOTP code from an authenticator app.

::: render
render=../../code/components/form/pin-input/preview.vue
:::

::: tip
Pasting a code fills the fields automatically. Non-digit characters are stripped and longer values are truncated to `max-length`, so a partial or padded paste still lands the cursor on the last filled field.
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic pin input.
example=../../code/components/form/pin-input/basic.vue
:::

::: example Toggle || A pin input where you can toggle the private state.
example=../../code/components/form/pin-input/toggle.vue
:::

::: example Custom || A pin input with a different amount of numbers.
example=../../code/components/form/pin-input/longer.vue
:::

::: example Accessible label || An accessible label for screen readers; pasted codes are truncated to the length and partial pastes are supported.
example=../../code/components/form/pin-input/accessible.vue
:::
