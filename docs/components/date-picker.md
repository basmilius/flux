---
outline: deep

emits:
    -   name: update:model-value
        description: Triggered when a new value is selected.
        type: [ "DateTime | [DateTime, DateTime] | null" ]

props:
    -   name: model-value
        description: The selected value. With a range mode this is a start and end, from the start of the first day to the end of the last day.
        type: [ 'DateTime', '[DateTime, DateTime]', 'null' ]

    -   name: max
        description: The maximum date that can be selected.
        type: DateTime
        optional: true

    -   name: min
        description: The minimum date that can be selected.
        type: DateTime
        optional: true

    -   name: range-mode
        description: Which range mode should be used.
        type: [ '"range"', '"week"', '"month"' ]
        optional: true

requiredIcons:
    - angle-left
    - angle-right
---

# Date picker

The date picker lets users select a date, or a range of days, a week or a month with `range-mode`. It shows a grid of days, with separate views to jump to a month or a year. Set `min` and `max` to limit the dates that can be selected.

::: render
render=../code/components/date-picker/preview.vue
:::

::: tip Accessibility
One day in the grid is a tab stop. The arrow keys move by day and week, <kbd>Home</kbd> and <kbd>End</kbd> jump to the start and end of the week, and <kbd>Page Up</kbd> / <kbd>Page Down</kbd> move a month (hold <kbd>Shift</kbd> for a year). The month and year views move with the arrow keys as well, and <kbd>Page Up</kbd> / <kbd>Page Down</kbd> page through the years.
:::

<FrontmatterDocs/>

## Examples

::: example Single || A single date can be selected here.
example=../code/components/date-picker/single.vue
:::

::: example Range || A date range can be selected here.
example=../code/components/date-picker/range.vue
:::

::: example Week || A week can be selected here.
example=../code/components/date-picker/week.vue
:::

::: example Month || A month can be selected here.
example=../code/components/date-picker/month.vue
:::

## Used components

- [Button](./button)
    - [Secondary](./button/secondary)
