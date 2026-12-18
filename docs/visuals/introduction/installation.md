# Installation

There are two ways to add Flux Visuals to your Vue project: a plain installation, or an installation through the Vite preset that gives you access to the source code.

::: tip
Flux Visuals relies on the Flux [design tokens](../../guide/introduction/design-tokens) for its colors and radii: semantic tokens such as `--surface` and `--foreground`, intent tokens such as `--primary-solid`, and `--radius`. Always install and load `@flux-ui/components` alongside it, otherwise the effects render without a theme.
:::

## Plain installation

::: tip
This is the recommended way to use Flux Visuals. Use it if you don't need to customize the style of Flux Visuals and don't need its source code.
:::

### Step 1

Open your project's root directory in your terminal and run the following command:

::: code-group

```shell [bun]
bun add @flux-ui/visuals @flux-ui/components
```

```shell [pnpm]
pnpm install @flux-ui/visuals @flux-ui/components
```

```shell [yarn]
yarn add @flux-ui/visuals @flux-ui/components
```

```shell [npm]
npm install @flux-ui/visuals @flux-ui/components
```

:::

### Step 2

Once the installation is complete, add the following lines to your `main.ts` file:

```ts [main.ts]
import '@flux-ui/visuals/style.css'
import '@flux-ui/components/style.css'
```

### Step 3

Import the components you want to use, like this:

```vue [Hero.vue]
<template>
    <FluxVisualBorderBeam variant="medium"> <!-- [!code focus:3] -->
        <FluxPane>...</FluxPane>
    </FluxVisualBorderBeam>
</template>

<script
    setup
    lang="ts">
    import { FluxPane } from '@flux-ui/components'
    import { FluxVisualBorderBeam } from '@flux-ui/visuals' // [!code focus]
</script>
```

## Vite-preset installation

::: tip
Only use this form of installation if you need more control of Flux Visuals and need the Flux Visuals source code injected into your own project.
:::

### Step 1

Open your project's root directory in your terminal and run the following command:

::: code-group

```shell [bun]
bun add @flux-ui/visuals @flux-ui/components sass-embedded @basmilius/vite-preset
```

```shell [pnpm]
pnpm install @flux-ui/visuals @flux-ui/components sass-embedded @basmilius/vite-preset
```

```shell [yarn]
yarn add @flux-ui/visuals @flux-ui/components sass-embedded @basmilius/vite-preset
```

```shell [npm]
npm install @flux-ui/visuals @flux-ui/components sass-embedded @basmilius/vite-preset
```

:::

### Step 2

Once the installation is complete, you need to configure your `vite.config.ts` file to use Flux Visuals.

```ts [vite.config.ts]
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { composeLibrary, flux, preset } from '@basmilius/vite-preset'

const fluxVisuals = composeLibrary({
    name: '@flux-ui/visuals',
    alias: '~flux/visuals'
});

export default defineConfig({
    plugins: [
        vue(),
        preset(),
        flux(),
        fluxVisuals()
    ]
});
```

### Step 3

Import the components you want to use as shown in step 3 of the plain installation.
