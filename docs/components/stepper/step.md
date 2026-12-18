---
outline: deep

slots:
    -   name: default
        description: The content of the step.
---

# Stepper step

The stepper step holds the content of a single step within the [Stepper](./index).

<FrontmatterDocs/>

## Snippet

::: code-group

<<< @/code/components/stepper/step/snippet.vue [StepperStep.vue]

:::

## Usage

Each step is placed directly inside a [Stepper](./index). The stepper renders the [Stepper steps](./steps) indicator itself, based on the number of steps it receives. The step's content is only rendered when the corresponding step is active.

```vue
<FluxStepper v-model="currentStep">
    <FluxStepperStep>
        <p>Content for the first step.</p>
    </FluxStepperStep>

    <FluxStepperStep>
        <p>Content for the second step.</p>
    </FluxStepperStep>
</FluxStepper>
```

## Used components

- [Stepper](./index)
