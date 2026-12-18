---
outline: deep
---

# Charts

Flux Statistics includes several chart types built on top of [Apache ECharts](https://echarts.apache.org/). Each chart takes its data in its own [Flux type](../../introduction/types), through a `series`, `slices` or `nodes` prop, and accepts raw ECharts options through the optional `advanced-options` prop.

## Available charts

- [Area](./area)
- [Bar](./bar)
- [Box plot](./box-plot)
- [Bubble](./bubble)
- [Candlestick](./candlestick)
- [Donut](./donut)
- [Heatmap](./heatmap)
- [Line](./line)
- [Mixed](./mixed)
- [Pie](./pie)
- [Polar area](./polar-area)
- [Radar](./radar)
- [Radial bar](./radial-bar)
- [Scatter](./scatter)
- [Treemap](./treemap)

::: tip
Charts are best used inside a [Chart pane](../chart-pane) which provides a consistent header and legend area.
:::
