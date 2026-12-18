---
outline: deep

emits:
    -   name: update:model-value
        description: Triggered when the list of tags changes.
        type: [ 'string[]' ]

    -   name: update:search-query
        description: Triggered when the input text changes. Use `v-model:search-query` to control or observe it.
        type: [ string ]

    -   name: add
        description: Triggered when a tag is added, with the tag value.
        type: [ string ]

    -   name: remove
        description: Triggered when a tag is removed, with the tag value.
        type: [ string ]

props:
    -   name: model-value
        description: The list of tags.
        type: string[]
        optional: true

    -   name: search-query
        description: The current input text. Use `v-model:search-query` to control or observe it.
        type: string
        optional: true

    -   name: delimiters
        description: The keys that commit the current input as a tag.
        type: string[]
        optional: true
        default: "['Enter', ',']"

    -   name: disabled
        description: Whether the input is disabled.
        type: boolean
        optional: true

    -   name: error
        description: An error message, putting the input in an invalid state.
        type: [ 'string | null' ]
        optional: true

    -   name: is-condensed
        description: If the input is rendered at a reduced height.
        type: boolean
        optional: true

    -   name: is-duplicates-allowed
        description: Whether duplicate tags are allowed.
        type: boolean
        optional: true

    -   name: is-readonly
        description: Whether the input is read-only. Tags can no longer be added or removed.
        type: boolean
        optional: true

    -   name: is-secondary
        description: If the field is secondary and is rendered in an alternative style.
        type: boolean
        optional: true

    -   name: max
        description: The maximum number of tags.
        type: number
        optional: true

    -   name: name
        description: The name attribute of the underlying input element.
        type: string
        optional: true

    -   name: placeholder
        description: Placeholder shown when there are no tags.
        type: string
        optional: true

    -   name: suggestions
        description: Optional suggestions shown in a dropdown while typing.
        type: FluxFormSelectOption[]
        optional: true

    -   name: tag-color
        description: The color of the tags.
        type: FluxColor
        optional: true

    -   name: validate
        description: A function that returns whether a value is a valid tag.
        type: ( value:&nbsp;string ) => boolean
        optional: true

requiredIcons:
    - xmark
---

# Tags input

The tags input lets users build a list of tags by typing and committing each value, for example to assign keywords or labels. Values are committed on Enter or a comma (configurable), pasted text is split into multiple tags, and Backspace on an empty input removes the last tag. When `suggestions` are provided, a filtered dropdown is shown while typing.

::: info
Picking a suggestion stores its `value` (as a string) when one is set, falling back to the `label` otherwise. This keeps the bound `v-model` made up of stable identifiers rather than display text. The input is exposed as a `role="combobox"` and links the highlighted suggestion through `aria-activedescendant`.
:::

::: render
render=../../code/components/form/tags-input/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A basic tags input.
example=../../code/components/form/tags-input/basic.vue
:::

::: example Suggestions || A tags input with suggestions.
example=../../code/components/form/tags-input/suggestions.vue
:::

::: example Tag color || Render the tags in a chosen color with `tag-color`.
example=../../code/components/form/tags-input/tag-color.vue
:::

::: example Validation || Only accept valid entries by passing a `validate` function.
example=../../code/components/form/tags-input/validation.vue
:::

::: example Custom delimiters || Commit tags on a space or comma. Custom delimiters replace the defaults, so include `Enter` to keep committing on Enter.
example=../../code/components/form/tags-input/delimiters.vue
:::

::: example Disabled || A disabled tags input with existing tags.
example=../../code/components/form/tags-input/disabled.vue
:::

## Used components

- [Tag](../tag)
