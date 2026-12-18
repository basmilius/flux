# Installation

To start using Flux in your Vue application, you'll need to add it to your project. This section provides step-by-step instructions on how to install Flux, ensuring you can quickly integrate its components into your development workflow.

## Requirements

Flux requires Vue `^3.6.0-rc.20`, the range every package declares as its peer. Each package expects these peer dependencies. Bun and npm install missing peers for you; with another package manager, add them yourself.

| Package                 | Peer dependencies                                                                                                                                                               |
|-------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `@flux-ui/components`   | `@basmilius/common`, `@basmilius/utils`, `@flux-ui/internals`, `@fortawesome/fontawesome-common-types`, `luxon`, `vue`, `vue-i18n`, and `vue-router` (optional)               |
| `@flux-ui/internals`    | `@basmilius/common`, `@basmilius/utils`, `luxon`, `vue`, `vue-i18n`                                                                                                             |
| `@flux-ui/types`        | `@fortawesome/fontawesome-common-types`, `vue`                                                                                                                                  |
| `@flux-ui/application`  | `@basmilius/common`, `@flux-ui/components`, `@flux-ui/internals`, `vue`, `vue-i18n`, `vue-router`                                                                              |
| `@flux-ui/statistics`   | `@basmilius/common`, `@basmilius/utils`, `@flux-ui/components`, `@flux-ui/internals`, `echarts`, `vue`, `vue-i18n`                                                             |
| `@flux-ui/ai`           | `@basmilius/utils`, `@flux-ui/components`, `@flux-ui/internals`, `vue`, `vue-i18n`                                                                                              |
| `@flux-ui/flow`         | `@basmilius/utils`, `@flux-ui/components`, `@flux-ui/internals`, `vue`, `vue-i18n`                                                                                              |
| `@flux-ui/visuals`      | `@basmilius/common`, `@basmilius/utils`, `@flux-ui/components`, `@flux-ui/internals`, `vue`, `vue-i18n`                                                                        |

`pinia` and `vue-router` are optional peers of `@basmilius/common`, but its bundle imports from both at the top level, so a bundler has to be able to resolve them. Install them as dev dependencies if your project does not already have them:

```shell
bun add -d pinia vue-router
```

Flux never uses a store, and an app without routes does not need a router either; this is only about the module graph resolving.

The icons come from [Font Awesome](../font-awesome). These docs and their examples import from the Font Awesome Pro packages (`@fortawesome/pro-regular-svg-icons` and friends), which need a Pro license and a token for the Font Awesome npm registry.

### Browser support

The color layer uses `light-dark()` and relative color syntax (`oklch(from ...)`) without a fallback. A browser that lacks them drops those declarations, and the color tokens built on them stay empty. The styles also rely on `:has()`, `color-mix()`, container queries and subgrid, which all arrived earlier. That makes the minimum:

| Browser         | Minimum version | Set by                  |
|-----------------|-----------------|-------------------------|
| Chrome and Edge | 123             | `light-dark()`          |
| Firefox         | 128             | Relative color syntax   |
| Safari          | 18              | Relative color syntax   |

Safari 16.4 to 17 shipped an older draft of relative color syntax in which calculations on channel values do not work correctly, so treat 18 as the floor there.

## Plain installation
::: tip
This is the most recommended way to use Flux. Use this form of installation if you don't need to customize the style of Flux or if you simply need to use the components without the source code.
:::

### Step 1

Open your project's root directory in your terminal and run the following command:

::: code-group

```shell [Bun]
bun add @flux-ui/components
```

```shell [PNPM]
pnpm install @flux-ui/components
```

```shell [Yarn]
yarn add @flux-ui/components
```

```shell [NPM]
npm install @flux-ui/components
```

:::

::: tip Date and calendar components
Components such as the [Date picker](../../../components/date-picker) and [Calendar](../../../components/calendar) rely on [luxon](https://moment.github.io/luxon/). Most package managers install it automatically as a peer dependency; add it explicitly with `bun add luxon` if yours does not.
:::

### Step 2
Every component that renders text calls `useI18n({useScope: 'global'})` from [vue-i18n](https://vue-i18n.intlify.dev/), so your app needs an i18n instance created with `legacy: false`, even if it only speaks English. Flux falls back to English for every key you did not translate. [Translations](../translations) covers the setup and lists the strings.

```ts [main.ts]
import { createApp } from 'vue';
import { createI18n } from 'vue-i18n';
import App from './App.vue';

const i18n = createI18n({ // [!code focus:3]
    legacy: false
});

createApp(App)
    .use(i18n) // [!code focus]
    .mount('#app');
```

### Step 3
Once the installation is completed, you need to add the following to your `main.ts` file.

```ts [main.ts]
import '@flux-ui/components/style.css'
```

### Step 4
For setting up icons, please refer to [Font Awesome](../font-awesome).

### Step 5
Wrap your application in `<FluxRoot>` once, at the top level, and import the components you want to use:

```vue [App.vue]
<template>
    <FluxRoot> <!-- [!code focus:7] -->
        <FluxPane>
            <FluxSecondaryButton
                href="https://flux-ui.dev"
                label="Button"/>
        </FluxPane>
    </FluxRoot>
</template>

<script
    lang="ts"
    setup>
    import { FluxPane, FluxRoot, FluxSecondaryButton } from '@flux-ui/components'; // [!code focus]
</script>
```

::: tip FluxRoot
`<FluxRoot>` is the mounting point for [tooltips](../../../components/tooltip), [overlays](../../../components/overlay), [slide-overs](../../../components/slide-over), [snackbars](../../../components/attention/snackbar) and the programmatic [`showAlert`](../../../components/attention/alert), [`showConfirm`](../../../components/attention/confirm) and [`showPrompt`](../../../components/attention/prompt). Add it once around your app; without it these features silently render nothing.
:::


## Vite-preset installation

::: tip
Only use this form of installation if you need more control of Flux and need the Flux source code injected into your own project.
:::

### Step 1

Open your project's root directory in your terminal and run the following command:

::: code-group

```shell [Bun]
bun add @flux-ui/components sass-embedded @basmilius/vite-preset
```

```shell [PNPM]
pnpm install @flux-ui/components sass-embedded @basmilius/vite-preset
```

```shell [Yarn]
yarn add @flux-ui/components sass-embedded @basmilius/vite-preset
```

```shell [NPM]
npm install @flux-ui/components sass-embedded @basmilius/vite-preset
```

:::

### Step 2

Once the installation is completed, you need to configure your Vite config file to use Flux.

::: tip
For more information on the vite-preset package, please refer to [@basmilius/vite-preset](https://github.com/basmilius/packages/tree/main/packages/vite-preset)
:::

```ts [vite.config.ts]
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { flux, preset } from '@basmilius/vite-preset'

export default defineConfig({
    plugins: [
        vue(),
        preset(),
        flux()
    ]
});
```

### Step 3

Create an i18n instance with `legacy: false`, as shown in step 2 of the plain installation.

### Step 4

For setting up icons, please refer to [Font Awesome](../font-awesome).

### Step 5

Wrap your application in `<FluxRoot>` once, at the top level, and import the components you want to use:

```vue [App.vue]
<template>
    <FluxRoot> <!-- [!code focus:7] -->
        <FluxPane>
            <FluxSecondaryButton
                href="https://flux-ui.dev"
                label="Button"/>
        </FluxPane>
    </FluxRoot>
</template>

<script
    lang="ts"
    setup>
    import { FluxPane, FluxRoot, FluxSecondaryButton } from '@flux-ui/components'; // [!code focus]
</script>
```
