---
outline: deep

emits:
    -   name: close
        description: Triggered when the close button is clicked.
        type: [ ]

props:
    -   name: color
        description: The color of the notice.
        type: FluxColor
        optional: true
        default: gray
        
    -   name: icon
        description: The icon that is shown at the start of the notice.
        type: FluxIconName
        optional: true

    -   name: is-center
        description: Centers the contents of the notice horizontally.
        type: boolean
        optional: true

    -   name: is-closeable
        description: Allows the notice to be closed.
        type: boolean
        optional: true

    -   name: is-fluid
        description: Removes the rounded corners and the side borders, so the notice spans its container from edge to edge.
        type: boolean
        optional: true

    -   name: is-loading
        description: Adds a loading state at the start of the notice.
        type: boolean
        optional: true

    -   name: message
        description: The message of the notice.
        type: string
        optional: true

    -   name: title
        description: The title of the notice.
        type: string
        optional: true

slots:
    -   name: default
        description: Extra content that should be rendered inside the notice.

    -   name: end
        description: Content that should render at the horizontal end of the notice.

requiredIcons:
    - xmark
---

# Notice

The notice informs users about a status, an event or the result of an action. It can include an icon, a message and a title.

::: render
render=../../code/components/attention/notice/preview.vue
:::

::: tip
For brief, temporary messages that dismiss themselves, use the [Snackbar](./snackbar) component.
:::

<FrontmatterDocs/>

## Examples

::: example Basic || Notices can display the result of an action that the user performed. The color of the notice depends on whether the result of that action is positive or negative.
example=../../code/components/attention/notice/basic.vue
:::

::: example Loading || Notices may also indicate that something is loading.
example=../../code/components/attention/notice/loading.vue
:::

::: example Closeable || Add `is-closeable` to let users dismiss a notice. The `close` event fires when the close button is clicked.
example=../../code/components/attention/notice/closeable.vue
:::

::: example With action || Use the `end` slot to render trailing content such as a button next to the message.
example=../../code/components/attention/notice/action.vue
:::

::: example Centered || The `is-center` prop horizontally centers the contents of the notice.
example=../../code/components/attention/notice/centered.vue
:::

::: example Severity colors || The `color` prop conveys the severity of the message.
example=../../code/components/attention/notice/colors.vue
:::

## Severity examples

The color conveys the severity of the message. For example:

- `danger`: Failed to save data. Please try again.
- `info`: New updates are available.
- `success`: Data saved successfully.
- `warning`: You have unsaved changes.
- `gray`: We've updated the invoice filter, see what's new.

## Accessibility

The notice exposes its severity to assistive technology. A `danger` or `warning` notice uses `role="alert"` with `aria-live="assertive"` so it is announced immediately, while all other colors use `role="status"` with `aria-live="polite"`.

## Used components

- [Icon](../icon)
- [Spinner](../spinner)
