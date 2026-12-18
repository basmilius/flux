# Colors

Flux ships a color palette of six colors: **gray**, **primary**, **danger**, **info**, **success**, and **warning**. Each color is available in 12 shades, from 25 to 950.

A shade is the same color in both themes, so `--palette-gray-950` is always near-black. The palette is the last layer to use. Styling with a shade means handling both themes yourself, which the [semantic and intent tokens](./design-tokens) already do. Flux components are built on those tokens.

Shades are written in [OKLCH](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch), so lightness is perceptual and a shade can be mixed or tinted without the hue drifting.

::: danger Removed in this version
The palette used to be exposed as `--gray-*`, `--primary-*` and so on, and dark mode mirrored the whole scale: `--gray-950` was near-black in light and near-white in dark. Those names are gone. A reference to one of those shades now resolves to nothing and paints as if the declaration were absent, without an error. Use a semantic token instead, or `--palette-*` when none fits. [Upgrading to v4](./upgrading-v4) walks through the substitution.
:::

## Gray

<ColorPalette label="Gray" name="gray"/>

## Primary

<ColorPalette label="Primary" name="primary"/>

## Danger

<ColorPalette label="Danger" name="danger"/>

## Info

<ColorPalette label="Info" name="info"/>

## Success

<ColorPalette label="Success" name="success"/>

## Warning

<ColorPalette label="Warning" name="warning"/>
