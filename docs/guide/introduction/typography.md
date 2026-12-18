---
outline: deep
---

# Typography

This page covers the font families, text sizes and element styles in Flux, and how to apply them to text in your application.

Outside of any container, Flux applies only light element defaults: heading sizes and weights, link styling and a monospace font for code. Rich prose, with vertical rhythm, decorated blockquotes, list markers and styled tables, lives inside the [Prose](/components/prose) component. Every example below is wrapped in `FluxProse`.

::: tip
Flux uses the [Inter Variable](https://rsms.me/inter/) font family by default, but does not ship it. [Load the font](#using-inter-variable-font) in your application.
:::

## The text scale

Text comes in seven steps, and each step pairs a font-size with a line-height. Always set the two together. An element with only a font-size keeps the line-height it inherits, which is 22px from `body`.

```css
.my-label {
    font-size: var(--font-size-small);
    line-height: var(--line-height-small);
}
```

Pick a step by role rather than by measuring the design:

- **2xsmall** (12/18) for fine print, such as meta rows and badges.
- **xsmall** (13/18) for compact labels, such as the character counter of a form field.
- **small** (14/21) for interface text: tables, menus, tooltips.
- **default** (15/22) for body text. This is inherited, so you rarely set it.
- **large** (16/24) for a prominent single line, such as a pane caption.
- **xlarge** (18/27) for titles that sit below heading level.
- **2xlarge** (21/30) for large numeric inputs, such as PIN digits.

Deviate from a pair only when an element has to line up with a line box it does not own.

Anything with a fixed height should set its own step rather than inherit one. A medium button is 36px high whatever surrounds it, so its label stays 15px even inside a 14px table cell.

See [Design tokens](/guide/introduction/design-tokens#text-scale) for the full table.

## Examples
::: example Headings
example=../../code/guide/introduction/typography/headings.vue
:::

::: example Paragraph
example=../../code/guide/introduction/typography/paragraph.vue
:::

::: example Lists
example=../../code/guide/introduction/typography/lists.vue
:::

::: example Image
example=../../code/guide/introduction/typography/image.vue
:::

::: example Blockquote
example=../../code/guide/introduction/typography/blockquote.vue
:::

## Using Inter Variable font
Flux reads its font from the `--font-sans` custom property, which defaults to the value below. Load Inter Variable under the family name `inter-variable`, or override `--font-sans` with the family name you load it under.

```css [app.css]
:root {
    --font-sans: inter-variable, sans-serif;
}
```
