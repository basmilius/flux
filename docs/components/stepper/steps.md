---
outline: deep

emits:
    -   name: activate
        description: Triggered when a step is clicked.
        type: [ number ]

props:
    -   name: amount
        description: The number of steps.
        type: number

    -   name: current
        description: The zero-based index of the current step, the same index the activate event gives.
        type: number

requiredIcons:
    - check
---

# Stepper steps

The stepper steps component is the numbered row of steps that the [Stepper](./index) shows above its content. It marks the current step and the completed ones, and clicking a step emits `activate`.

::: render
render=../../code/components/stepper/steps/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || A row of four steps.
example=../../code/components/stepper/steps/basic.vue
:::

::: example Progress states || The `current` prop sets the active step. Completed steps show a check.
example=../../code/components/stepper/steps/progress.vue
:::

::: example Two steps || A row with only two steps.
example=../../code/components/stepper/steps/two-steps.vue
:::

## Used components

- [Icon](../icon)
