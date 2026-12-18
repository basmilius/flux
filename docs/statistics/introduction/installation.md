# Installation

There are two ways to add Flux Statistics to your Vue project: a plain installation, or an installation through the Vite preset that gives you access to the source code.

## Plain installation

::: tip
This is the recommended way to use Flux Statistics. Use it if you don't need to customize the style of Flux Statistics and don't need its source code.
:::

### Step 1

Open your project's root directory in your terminal and run the following command:

::: code-group

```shell [bun]
bun add @flux-ui/statistics @flux-ui/components
```

```shell [pnpm]
pnpm install @flux-ui/statistics @flux-ui/components
```

```shell [yarn]
yarn add @flux-ui/statistics @flux-ui/components
```

```shell [npm]
npm install @flux-ui/statistics @flux-ui/components
```

:::

### Step 2

Once the installation is complete, add the following lines to your `main.ts` file:

```ts [main.ts]
import '@flux-ui/statistics/style.css'
import '@flux-ui/components/style.css'
```

### Step 3

Import the components you want to use, like this:

```vue [Dashboard.vue]
<template>
    <FluxStatisticsGrid :md="3"> <!-- [!code focus:13] -->
        <FluxStatisticsKpi
            icon="users"
            title="Total users"
            value="12,430"
            :change="{color: 'success', icon: 'arrow-trend-up', value: '+8.2%'}"/>

        <FluxStatisticsKpi
            icon="cart-shopping"
            title="Orders"
            value="3,821"
            :change="{color: 'danger', icon: 'arrow-trend-down', value: '-1.4%'}"/>
    </FluxStatisticsGrid>
</template>

<script
    setup
    lang="ts">
    import { FluxStatisticsGrid, FluxStatisticsKpi } from '@flux-ui/statistics' // [!code focus:2]
</script>
```

## Vite-preset installation

::: tip
Only use this form of installation if you need more control of Flux Statistics and need the Flux Statistics source code injected into your own project.
:::

### Step 1

Open your project's root directory in your terminal and run the following command:

::: code-group

```shell [bun]
bun add @flux-ui/statistics @flux-ui/components sass-embedded @basmilius/vite-preset
```

```shell [pnpm]
pnpm install @flux-ui/statistics @flux-ui/components sass-embedded @basmilius/vite-preset
```

```shell [yarn]
yarn add @flux-ui/statistics @flux-ui/components sass-embedded @basmilius/vite-preset
```

```shell [npm]
npm install @flux-ui/statistics @flux-ui/components sass-embedded @basmilius/vite-preset
```

:::

### Step 2

Once the installation is complete, you need to configure your `vite.config.ts` file to use Flux Statistics.

```ts [vite.config.ts]
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { flux, fluxStatistics, preset } from '@basmilius/vite-preset'

export default defineConfig({
    plugins: [
        vue(),
        preset(),
        flux(),
        fluxStatistics()
    ]
});
```

### Step 3

Import the components you want to use as shown in step 3 of the plain installation.

## Translating names

The words on a chart are the series names, slice labels and axis names you hand
over. Those go through
[vue-i18n](https://vue-i18n.intlify.dev/) like every other string in Flux, so you
can pass a translation key where you would otherwise pass finished text.

```vue
<template>
    <FluxStatisticsLineChart
        :labels="labels"
        :series="[{name: 'dashboard.revenue', data}]"/>
</template>
```

A name without a message behind it is rendered exactly as it was given, so labels
that are already written in the reader's language need nothing at all.

Four labels have an English default that works the same way: `Current` and
`Previous` in `FluxStatisticsComparison`, and `Up` and `Down` in the legend of
`FluxStatisticsCandlestickChart`. Add a message under that exact word to translate it.
