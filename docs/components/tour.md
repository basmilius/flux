---
outline: deep

emits:
    -   name: finish
        description: Triggered when the last step is completed.
        type: []

    -   name: skip
        description: Triggered when the tour is skipped or dismissed with Escape.
        type: []

    -   name: next
        description: Triggered when advancing to the next step, with the new step index.
        type: [ number ]

    -   name: prev
        description: Triggered when going back a step, with the new step index.
        type: [ number ]

    -   name: update:is-active
        description: Triggered when the tour starts or ends.
        type: [ boolean ]

    -   name: update:step
        description: Triggered when the current step changes, with the new step index.
        type: [ number ]

props:
    -   name: is-active
        description: Whether the tour is running. Works with v-model.
        type: boolean

    -   name: step
        description: The index of the current step, starting at 0. Works with v-model.
        type: number
        optional: true
        default: 0

    -   name: mask-padding
        description: The padding in pixels around the highlighted element.
        type: number
        optional: true
        default: 8

    -   name: root
        description: Container the step targets are resolved within. Useful when multiple tours share selectors on one page. Defaults to the document.
        type: string | HTMLElement | (() => HTMLElement | null)
        optional: true

slots:
    -   name: default
        description: The steps of the tour, provided as Tour item components.

requiredIcons:
    - angle-left
    - angle-right
    - check
---

# Tour

The Tour component guides users through a sequence of steps, highlighting a target element with a spotlight and showing a popover next to it. Declare the steps with [Tour item](#tour-item) components, and control the tour through `v-model:is-active` and `v-model:step`. While the tour is active, the rest of the page is dimmed and not interactive, and `Escape` skips the tour.

::: render
render=../code/components/tour/preview.vue
:::

::: tip
Each step's `target` is a CSS selector or a function returning an element. Make sure the target exists in the DOM when its step becomes active; a step whose target is missing shows its popover in the middle of the screen without a spotlight.
:::

::: tip
While a tour is active the popover has `role="dialog"` and traps focus, so keyboard users stay within the current step. The step body is announced through an `aria-live` region and the title is linked via `aria-labelledby`.
:::

<FrontmatterDocs/>

## Tour item

Each step of the tour is a `FluxTourItem`. It targets an element through the `target` prop, optionally shows a `title`, and renders its default slot as the step content.

| Prop                | Type                                    | Description                                                                        |
|---------------------|-----------------------------------------|------------------------------------------------------------------------------------|
| <kbd>target</kbd>   | `string \| (() => HTMLElement \| null)` | A CSS selector or getter for the element this step highlights.                     |
| <kbd>title</kbd>    | `string`                                | The optional title shown at the top of the step.                                   |
| <kbd>position</kbd> | `FluxTourPosition`                      | The optional position of the popover relative to the target. Defaults to `bottom`. |

The default slot holds the step content.

## Examples

::: example Basic || A three-step product tour.
example=../code/components/tour/preview.vue
:::

::: example Positions || Control where each popover appears with the position prop.
example=../code/components/tour/positions.vue
:::

::: example Custom content || Render any component inside a step through its default slot.
example=../code/components/tour/custom.vue
:::

::: example Rich onboarding || Steps that show a progress bar, avatars and an action.
example=../code/components/tour/rich.vue
:::

## Used components

- [Pane](./pane/)
- [Button](./button/)
