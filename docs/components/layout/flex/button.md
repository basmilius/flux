---
outline: deep

props:
    -   name: direction
        description: The direction in which the elements are stacked.
        type: string
        optional: true
        default: horizontal
        
    -   name: gap
        description: The gap between each button.
        type: number
        optional: true
        default: 9
        
    -   name: is-filled
        description: If the buttons should fill the available space.
        type: boolean
        optional: true

slots:
    -   name: default
        description: The buttons that should be stacked.
---

# Button stack

The button stack arranges related buttons horizontally or vertically, with the same gap between each of them.

::: render
render=../../../code/components/layout/flex/button/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Horizontal || A horizontal button stack.
example=../../../code/components/layout/flex/button/horizontal.vue
:::

::: example Vertical || A vertical button stack.
example=../../../code/components/layout/flex/button/vertical.vue
:::

## Used components

- [Flex](./)
