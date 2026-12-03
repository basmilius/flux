---
outline: deep

emits:
    -   name: update:model-value
        description: Triggered when a standalone radio is selected.
        type: [ string, number, boolean ]

props:
    -   name: value
        description: The value of the radio, bound to the radio group's model.
        type: [ string, number, boolean ]

    -   name: model-value
        description: The selected value. Used when the radio is standalone; inside a radio group the group's model wins.
        type: [ string, number, boolean ]
        optional: true

    -   name: name
        description: The name of a standalone radio. Radios with the same name and model form one group, for example one radio per table row.
        type: string
        optional: true

    -   name: label
        description: The label of the radio.
        type: string
        optional: true

    -   name: sub-label
        description: A secondary line of text shown below the label. The radio stays aligned with the label.
        type: string
        optional: true

    -   name: disabled
        description: If the radio is disabled.
        type: boolean
        optional: true

slots:
    -   name: default
        description: The label content of the radio. Falls back to the label prop.

    -   name: label
        description: Replaces the label and sub-label with custom content, allowing HTML inside the text area of the radio. Takes precedence over the default slot.
---

# Radio

A radio represents a single option within a [Radio group](./group). It carries a `value`; selecting it updates the group's `v-model` to that value. A radio can render a plain label or fully custom content through its default slot.

::: render
render=../../../code/components/form/radio/preview.vue
:::

::: warning
This component is best used within a [Radio group](./group). Where a group element cannot wrap the radios, such as one radio per row of an [editable table](../../table/), give them the same `name` and `v-model`; the browser then moves between them with the arrow keys.
:::

<FrontmatterDocs/>

## Examples

::: example Custom content || A radio with custom label content.
example=../../../code/components/form/radio/content.vue
:::

::: example Sub-label || A radio with a secondary line of text below the label.
example=../../../code/components/form/radio/sub-label.vue
:::

::: example Disabled option || A radio group where a single option is disabled.
example=../../../code/components/form/radio/disabled-option.vue
:::

::: example Label only || A minimal radio group using just the `label` prop.
example=../../../code/components/form/radio/label-only.vue
:::

## Used components

- [Radio group](./group)
