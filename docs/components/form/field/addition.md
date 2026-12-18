---
outline: deep

props:
    -   name: icon
        description: The icon of the form field addition.
        type: FluxIconName
        optional: true

    -   name: id
        description: The id of the addition element. The Form field uses this to link the message to its control through aria-describedby.
        type: string
        optional: true

    -   name: message
        description: The message to display.
        type: string
        optional: true
        
    -   name: mode
        description: The mode of the form field addition.
        type: [ '"hint"', '"error"' ]
        optional: true
        default: hint

slots:
    -   name: default
        description: Additional content rendered after the message, typically rich content such as a link.
---

# Field addition

The field addition displays a hint or an error message beneath an input field. A hint helps users enter the right information, and an error tells them what to fix when validation fails.

::: render
render=../../../code/components/form/field/addition/preview.vue
:::

::: tip
This component is best used within a [Form field](index.md).
:::

<FrontmatterDocs/>

## Examples

::: example Hint || A form field addition that displays a hint.
example=../../../code/components/form/field/addition/hint.vue
:::

::: example Error || A form field addition that displays an error.
example=../../../code/components/form/field/addition/error.vue
:::

## Used components

- [Icon](../../icon)
