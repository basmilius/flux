---
outline: deep

slots:
    -   name: default
        description: The components that should share a single legend context.
---

# Legend scope

The legend scope is a renderless wrapper that provides a shared chart legend context to its children. It lets you pair a chart or a [Percentage bar](./percentage-bar) with a `FluxStatisticsLegend` outside of a `FluxStatisticsChartPane`, and keeps the hover synchronization between the two in both directions.

`FluxStatisticsChartPane` uses this wrapper internally, so using the scope directly gives the same behavior.

::: render
render=../../code/statistics/components/legend-scope/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example With a donut chart || A donut chart paired with a statistics legend in a custom layout, sharing hover state through the scope.
example=../../code/statistics/components/legend-scope/with-donut.vue
:::

::: example With a pie chart || A pie chart with icons paired with a statistics legend outside of a chart pane.
example=../../code/statistics/components/legend-scope/with-pie.vue
:::

## Used components

- [Charts](./charts/)
- [Legend](./legend/)
- [Percentage bar](./percentage-bar)
