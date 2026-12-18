---
layout: home

title: "Flux"
titleTemplate: ":title"

hero:
    name: "Flux"
    text: "An opinionated component library"
    tagline: "Created for Vue 3"
    actions:
        -   theme: brand
            text: Get started
            link: /guide/introduction/installation/manual

        -   theme: alt
            text: Components
            link: /components

        -   theme: alt
            text: View on GitHub
            link: https://github.com/basmilius/flux

features:
    -   title: Essential components
        details: Buttons, forms, menus, dialogs, data tables, calendars and more, with separate packages for charts, application layouts and node graphs.
        icon: 🚀
        link: './components'
        linkText: View all

    -   title: Opinionated design
        details: One set of design tokens for color, spacing and text, with a light and a dark theme.
        icon: ⭐️
        link: './guide/introduction/installation/manual'
        linkText: Get started
---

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
