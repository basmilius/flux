---
outline: deep

props:
    -   name: disabled
        description: If the child components should be disabled.
        type: boolean
        optional: true
        default: true

slots:
    -   name: default
        description: The elements that should be disabled.
---

# Disabled

The disabled component provides a shared disabled state to all components within it, so you can disable a whole section without setting the `disabled` prop on each component. It does not change anything visually itself. It provides the value through Vue's injection system, and nested Flux components read it to adjust their own appearance and behavior.

::: render
render=../code/components/disabled/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Basic || An entire section disabled through a single wrapper.
example=../code/components/disabled/basic.vue
:::

::: example Toggle a section || Bind the shared state to your own toggle.
example=../code/components/disabled/toggle.vue
:::
