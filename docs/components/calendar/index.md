---
outline: deep

emits:
    -   name: navigate
        description: Triggered when the calendar is being navigated. The first parameter is the view date, the second the start date of the visible range and the third the end date of the visible range.
        type: [ DateTime, DateTime, DateTime ]

    -   name: reschedule
        description: Triggered when an item is dropped on a day or time-slot, and on every arrow key press that moves a grabbed item. Only fires when `is-draggable` is enabled.
        type:
            - '{ id: string | number; fromDate: DateTime; toDate: DateTime }'

    -   name: resize
        description: Triggered when an item is resized in a time-grid view via top/bottom drag-handles. Only fires when `is-draggable` is enabled.
        type:
            - '{ id: string | number; fromDate: DateTime; toDate: DateTime; fromDuration: number; toDuration: number }'

    -   name: dragStart
        description: Triggered when a draggable item starts being dragged.
        type:
            - '{ id: string | number; fromDate: DateTime }'

    -   name: dragEnd
        description: Triggered when a drag ends, regardless of whether a drop happened.
        type:
            - '{ id: string | number }'

    -   name: keyboardGrab
        description: Triggered when an item is grabbed via keyboard (Space/Enter on a focused item).
        type:
            - '{ id: string | number; fromDate: DateTime }'

    -   name: keyboardCommit
        description: Triggered when a keyboard-grab is committed (Space/Enter on the target date or time-slot).
        type:
            - '{ id: string | number }'

    -   name: keyboardCancel
        description: Triggered when a keyboard-grab is canceled by Escape or a view switch. The calendar does not undo earlier moves.
        type:
            - '{ id: string | number }'

props:
    -   name: initial-date
        description: The initial visible date.
        type: DateTime
        default: DateTime.now()
        optional: true

    -   name: is-loading
        description: Indicates that the calendar is loading.
        type: boolean
        optional: true

    -   name: is-draggable
        description: When true, items can be dragged between day-cells (and time-slots in time-grid views).
        type: boolean
        default: 'false'
        optional: true

    -   name: view
        description: Force a specific view. When omitted, the view auto-collapses based on the viewport (`xl`→month, `lg`→week, `md`→two-days, smaller→day).
        type: "'month' | 'week' | 'two-days' | 'day'"
        optional: true

    -   name: hour-range
        description: Inclusive-exclusive hour range shown in time-grid views.
        type: '[number, number]'
        default: '[0, 24]'
        optional: true

    -   name: pixels-per-minute
        description: Vertical scale for time-grid views. Default of 0.8 yields a 48px hour.
        type: number
        default: '0.8'
        optional: true

slots:
    -   name: default
        description: The calendar items that should be visible.

requiredIcons:
    - angle-left
    - angle-right
---

# Calendar

This component shows a calendar with four different views (month, week, two-days, day). Items can
be added to the calendar by filling the default slot with `FluxCalendarItem` instances.

::: render
render=../../code/components/calendar/preview.vue
:::

<FrontmatterDocs/>

## Snippet

::: code-group

<<< @/code/components/calendar/preview.vue [Calendar.vue]

:::

## Auto-responsive views

When you don't pass a `view` prop, the calendar picks a view based on the viewport width. It shows `month`
from the `xl` breakpoint, `week` from `lg`, `two-days` from `md` and `day` on smaller viewports.

::: render
render=../../code/components/calendar/auto-responsive.vue
:::

::: code-group

<<< @/code/components/calendar/auto-responsive.vue [AutoResponsive.vue]

:::

## Week view

A 7-column time-grid with a sticky day-header, an all-day section and a vertically scrollable hour-grid.
Use `duration` on items to set their length in minutes.

::: render
render=../../code/components/calendar/week-view.vue
:::

::: code-group

<<< @/code/components/calendar/week-view.vue [WeekView.vue]

:::

## Day view

The single-day variant of the time-grid. Items with `is-all-day` show in the all-day section above the grid.

::: render
render=../../code/components/calendar/day-view.vue
:::

::: code-group

<<< @/code/components/calendar/day-view.vue [DayView.vue]

:::

## Draggable items

Set `is-draggable` on the calendar to let users move items between day-cells (and time-slots in time-grid views).
The calendar is fully controlled. Listen for the `reschedule` event and update your own state. While dragging,
hovering the previous/next month buttons advances the view so items can be moved across months.

::: render
render=../../code/components/calendar/draggable.vue
:::

::: code-group

<<< @/code/components/calendar/draggable.vue [Draggable.vue]

:::

## Resize

In time-grid views, items expose top and bottom drag-handles when the calendar is `is-draggable`. Listen
for the `resize` event to update your `duration` (and optionally `date` for top-handle resizes).

::: render
render=../../code/components/calendar/resize.vue
:::

::: code-group

<<< @/code/components/calendar/resize.vue [Resize.vue]

:::

## Keyboard navigation

When `is-draggable` is enabled, items become focusable. Press <kbd>Tab</kbd> to focus an item, then
<kbd>Space</kbd> or <kbd>Enter</kbd> to grab. Use the <kbd>arrow keys</kbd> to move it (per day in
month, per 30 minutes or per day in time-grid). Every move emits `reschedule`. <kbd>Space</kbd> or
<kbd>Enter</kbd> drops the item. <kbd>Escape</kbd> releases it without undoing the moves, so restore
the original date in `keyboardCancel` if you need that.

::: render
render=../../code/components/calendar/keyboard.vue
:::

::: code-group

<<< @/code/components/calendar/keyboard.vue [Keyboard.vue]

:::

## Plain items

An item with only text in the slot, for calendars that list the events of a day.

::: render
render=../../code/components/calendar/plain.vue
:::

::: code-group

<<< @/code/components/calendar/plain.vue [Plain.vue]

:::

## Item with tooltip

Wrap your item content in a [Tooltip](../tooltip) component to show extra detail on hover.

::: render
render=../../code/components/calendar/tooltip.vue
:::

::: code-group

<<< @/code/components/calendar/tooltip.vue [Tooltip.vue]

:::

## Used components

- [Action bar](../action-bar)
- [Button](../button)
    - [Secondary](../button/secondary)
    - [Group](../button/group)
- [Calendar](../calendar)
    - [Item](../calendar/item)
- [Date picker](../date-picker)
- [Flyout](../flyout)
- [Spinner](../spinner)
