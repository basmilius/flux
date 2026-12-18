# Design tokens

Flux exposes its visual language as CSS custom properties. Use them to theme your application, to build components that match Flux, or to override a value for a single element.

The color tokens come in three layers:

| Layer        | Example                                                                    | Use it                                                                       |
|--------------|----------------------------------------------------------------------------|------------------------------------------------------------------------------|
| **Semantic** | <kbd>--surface</kbd>, <kbd>--foreground</kbd>, <kbd>--surface-stroke</kbd> | Always, unless one of the other two applies.                                 |
| **Intent**   | <kbd>--danger-solid</kbd>, <kbd>--primary-text</kbd>                       | When something carries a meaning: primary, danger, info, success or warning. |
| **Palette**  | <kbd>--palette-gray-600</kbd>                                              | To reshade the whole interface, or to build a token of your own out of.      |

A component that uses the palette directly has to handle both themes itself, which the semantic layer already does. See [Colors](./colors) for the palette itself, and [Upgrading to v4](./upgrading-v4) if you are coming from a version that exposed the scales as `--gray-*`.

## How a token knows the theme

Every token is declared once, on `:root`, and picks its value through [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark). The theme is the value of `color-scheme`, which Flux sets from the `dark` and `light` attributes:

```scss
:root, [light] { color-scheme: light; }
[dark]         { color-scheme: dark; }
```

Three things follow from that.

`light-dark()` resolves against the element a token is *used* on, not the one it was declared on. So putting `dark` on any element flips every Flux token inside it, however deep:

```vue
<div dark>
    <!-- Everything in here is dark, on an otherwise light page. -->
</div>
```

The browser reads `color-scheme` too, so native UI follows without extra styling: scrollbars, `<select>` popups, the date picker, autofill backgrounds and form controls.

An application that wants to follow the operating system needs no JavaScript:

```css
:root { color-scheme: light dark; }
```

Two things break this, so avoid them when you build tokens of your own:

- Registering a color token with `@property` and `syntax: '<color>'`. That computes the value eagerly on `:root` and freezes the theme there.
- Deriving an alpha variant with relative color syntax over a token that holds a `light-dark()`, as in `oklch(from var(--surface) l c h / .5)`. Write the variant out per theme instead. Relative color syntax over a *palette* stop is fine, since those hold a plain color.

## Intents

Every intent carries the same nine roles, gray included. A component that takes a `color` prop maps them once and then styles against the result, so it never picks a shade itself.

| Role                                            | What it is                                                                                                |
|-------------------------------------------------|-----------------------------------------------------------------------------------------------------------|
| <kbd>solid</kbd>                                | A filled surface in this intent: a button, a status pill.                                                 |
| <kbd>solid-hover</kbd>, <kbd>solid-active</kbd> | The same fill under interaction.                                                                          |
| <kbd>on-solid</kbd>                             | Text and icons on that fill.                                                                              |
| <kbd>muted</kbd>                                | A filled marking that carries information without asking for attention: a dot, a spinner, a progress bar. |
| <kbd>soft</kbd>                                 | A tinted background: a badge, a highlighted table row.                                                    |
| <kbd>soft-hover</kbd>                           | The same tint under interaction.                                                                          |
| <kbd>border</kbd>                               | The edge around a soft area.                                                                              |
| <kbd>text</kbd>                                 | Text in this intent, on a plain or a soft background.                                                     |

There is one `text` role, without a stronger variant for titles. On the gray scale a darker or lighter shade reads as more emphasis, but on a colored scale it loses its color, because chroma peaks in the middle of a scale and falls away at both ends. Set a title apart from its body with font weight instead.

`muted` exists next to `solid` for small markings such as a dot. All six intents put `muted` at the same perceptual distance from `--surface`. `solid` does not, since a gray `solid` is the darkest color on a light page, so a gray dot drawn with it outweighs a red one.

`on-solid` is not the same choice for every intent. At the shade the fill uses in light mode, green and orange are too light to carry white text, so they take dark text instead. Because of that, `solid-hover` moves *away* from the foreground rather than always darkening: under white text it gets darker, under dark text it gets lighter.

Each of these pairs is held to a contrast target: `on-solid` on `solid` at least 4.5, `text` at least 4.5 on `surface`, `soft` and `soft-hover`, and `focus-ring` at least 3 on every elevation level.

In your own code, read the roles straight off the intent you need. They are ordinary custom properties, so plain CSS is enough:

```css
.my-chip {
    background: var(--primary-soft);
    border: 1px solid var(--primary-border);
    color: var(--primary-text);
}
```

::: info Inside the library
Flux itself never writes an intent out per color. A component with a `color` prop runs one Sass loop that maps six of the roles onto a local `--intent-*` contract and then styles against that: `solid`, `muted`, `soft`, `soft-hover`, `border` and `text`. The three the mixin leaves out (`solid-hover`, `solid-active`, `on-solid`) are read straight off the intent, as `var(--#{$color}-solid-hover)`. Those mixins live in this repository under `~flux/components/css/mixin`; the alias is a monorepo path and `@flux-ui/components` publishes no `./css/*` entry, so the snippet below is for contributors to Flux, not for consumers.

```scss
@use '~flux/components/css/mixin';

@include mixin.color-variants(myComponent) using ($color) {
    @include mixin.intent($color);

    background: var(--intent-soft);
    border-color: var(--intent-border);
    color: var(--intent-text);
}
```
:::

## Elevation

There are five levels: `--surface-canvas`, `--background`, `--surface-sunken`, `--surface` and `--surface-raised`.

The two themes show height differently. In light every raised level stays white and the shadow shows the height. In dark a shadow on a near-black surface is barely visible, so the lightness of the layer shows the height, together with a translucent edge (`--surface-stroke-out`).

That difference is also why the order is not the same in both themes. `--surface-canvas` is the ground a board, a canvas or a well is drawn on, and it stays below everything in both. `--surface-sunken` is not a level of its own but a strip that has to read against the card it sits in: a table head, a pane footer, a tab bar. In light it does that by going darker than the card, in dark by going lighter, because a strip that moves further towards black stops holding its borders and its text.

| Token                       | Light                       | Dark                |
|-----------------------------|-----------------------------|---------------------|
| <kbd>--surface-canvas</kbd> | Below the page.             | Below the page.     |
| <kbd>--background</kbd>     | The page.                   | The page.           |
| <kbd>--surface-sunken</kbd> | Below the card.             | **Above** the card. |
| <kbd>--surface</kbd>        | The card.                   | The card.           |
| <kbd>--surface-raised</kbd> | The card, lifted by shadow. | Above the card.     |

A level is more than a background. Set the border along with it, and store the background in `--surface-current`, so anything inside can read the surface it sits on:

```css
.my-flyout {
    --surface-current: var(--surface-raised);

    background-color: var(--surface-current);
    background-clip: padding-box;
    border: 1px solid var(--surface-stroke-out);
    border-radius: var(--radius);
}
```

`background-clip` belongs to that border. `--surface-stroke-out` is translucent, so without the clip the background paints underneath the border and shows through it. Use `background-color` rather than the `background` shorthand, since the shorthand resets the clip.

The block above has no drop shadow. Add one yourself when the level needs it.

::: info Inside the library
Contributors have `mixin.elevation($level, $radius)` for exactly this block. It knows three levels: `'sunken'`, `'surface'` (the default) and `'raised'`. `--surface-canvas` and `--background` are grounds a page, a board or a canvas is drawn on rather than levels a component lifts itself to, so those are set by hand. The same alias caveat as above applies, so this is not available to consumers.

```scss
@use '~flux/components/css/mixin';

.myFlyout {
    @include mixin.elevation('raised');
}
```
:::

## The tokens

Both themes are shown side by side. The value under each swatch is what the browser computed, read back from the live page.

<TokenTable/>

## Radius

| Token                      | Value    | Usage                                               |
|----------------------------|----------|-----------------------------------------------------|
| <kbd>--radius</kbd>        | `12px`   | Default border-radius for surfaces and inputs.      |
| <kbd>--radius-half</kbd>   | `6px`    | Tight rounding, used inside chips and small inputs. |
| <kbd>--radius-double</kbd> | `24px`   | Larger rounding (heroes, illustrations).            |
| <kbd>--radius-full</kbd>   | `9999px` | Pill-shaped components such as `FluxBadge`.         |

## Typography

| Token                       | Value                        |
|-----------------------------|------------------------------|
| <kbd>--font-sans</kbd>      | `inter-variable, sans-serif` |
| <kbd>--font-monospace</kbd> | `jetbrains-mono, monospace`  |

### Text scale

Every size is paired with a line-height, and the two are always set together. An element with only a font-size keeps the line-height it inherits, which is 22px from `body`.

| Token                                                           | Value         | Usage                                                                          |
|-----------------------------------------------------------------|---------------|--------------------------------------------------------------------------------|
| <kbd>--font-size-2xsmall</kbd> <kbd>--line-height-2xsmall</kbd> | `12px` `18px` | Fine print: pagination, meta rows, `FluxBadge`.                                |
| <kbd>--font-size-xsmall</kbd> <kbd>--line-height-xsmall</kbd>   | `13px` `18px` | Compact labels, such as `FluxText` at `small`.                                 |
| <kbd>--font-size-small</kbd> <kbd>--line-height-small</kbd>     | `14px` `21px` | Interface text: tables, menus, tooltips, snackbars.                            |
| <kbd>--font-size-default</kbd> <kbd>--line-height-default</kbd> | `15px` `22px` | Body text. Inherited from `body`, so this is what you get when nothing is set. |
| <kbd>--font-size-large</kbd> <kbd>--line-height-large</kbd>     | `16px` `24px` | Prominent single lines: pane captions, section headers.                        |
| <kbd>--font-size-xlarge</kbd> <kbd>--line-height-xlarge</kbd>   | `18px` `27px` | Titles below heading level, such as `FluxText` at `large`.                     |
| <kbd>--font-size-2xlarge</kbd> <kbd>--line-height-2xlarge</kbd> | `21px` `30px` | Large numeric inputs, such as PIN digits.                                    |

Headings sit outside this scale and carry their own pair: `h1` is 27/42, `h2` is 21/33. The remaining levels line up with the scale, so `h3` is `xlarge`, `h4` is `large`, `h5` is `default` and `h6` is `small`.

::: tip Changing the base size
`--font-size-default` also sets the root font-size, so it is the basis for every `rem` in your own code. Override it on `:root` to rescale the interface, and override `--line-height-default` along with it to keep the two in proportion.
:::

## Motion

Flux transitions use these tokens. Use them in your own animations to match their timing.

| Token                           | Value                            |
|---------------------------------|----------------------------------|
| <kbd>--acceleration-curve</kbd> | `cubic-bezier(0.4, 0, 1, 1)`     |
| <kbd>--deceleration-curve</kbd> | `cubic-bezier(0, 0, 0.2, 1)`     |
| <kbd>--standard-curve</kbd>     | `cubic-bezier(0.4, 0, 0.2, 1)`   |
| <kbd>--swift-out-curve</kbd>    | `cubic-bezier(0.55, 0, 0.1, 1)`  |
| <kbd>--transition-default</kbd> | `180ms var(--swift-out-curve)`   |

## Sizing, shadows and component tokens

These are the other tokens you may override. Anything not on this page is internal: Flux reads it, but it can be renamed or removed in any release.

| Token                                                                                                                      | Default                                   | Usage                                                                                                         |
|----------------------------------------------------------------------------------------------------------------------------|-------------------------------------------|---------------------------------------------------------------------------------------------------------------|
| <kbd>--control-height-small</kbd> <kbd>--control-height-medium</kbd> <kbd>--control-height-large</kbd> <kbd>--control-height-xlarge</kbd> | `30px` `36px` `42px` `48px`               | Height of buttons, inputs and other controls per size.                                                        |
| <kbd>--shadow-px</kbd> <kbd>--shadow-xs</kbd> <kbd>--shadow-sm</kbd> <kbd>--shadow-md</kbd> <kbd>--shadow-lg</kbd> <kbd>--shadow-xl</kbd> <kbd>--shadow-2xl</kbd> | from a hairline up to a deep drop shadow  | Drop shadows, darker in dark mode. <kbd>--shadow-color</kbd> holds the base color they share.                 |
| <kbd>--pane-padding</kbd>                                                                                                  | `15px`                                    | Inner padding of a pane and the parts it is built of.                                                         |
| <kbd>--foreground-secondary</kbd>                                                                                          | a semantic color                          | Secondary text: captions, meta rows, placeholders.                                                            |
| <kbd>--overlay-width</kbd>                                                                                                 | `420px` `540px` `720px`                   | Maximum width of a `FluxOverlay`, per size. The overlay never grows past the viewport minus `90px`.          |
| <kbd>--overlay-max-height</kbd>                                                                                            | `840px`                                   | Maximum height of a `FluxOverlay`. The overlay never grows past the viewport minus `180px`.                  |
| <kbd>--snackbar-offset</kbd>                                                                                               | `calc(15px + env(safe-area-inset-bottom))` | Distance between the snackbars and the bottom of the screen on small screens, for example above a bottom bar. |
| <kbd>--flux-table-cell-padding-block</kbd> <kbd>--flux-table-cell-padding-inline</kbd>                                     | `9px` `15px`                              | Padding of a table cell.                                                                                      |
| <kbd>--card-list-inset</kbd>                                                                                               | `15px`                                    | Horizontal inset of an expanded card in a `FluxCardList`.                                                     |
| <kbd>--application-*</kbd>                                                                                                 | see below                                 | The layout of `FluxApplication` from `@flux-ui/application`.                                                  |

The application tokens are <kbd>--application-duration</kbd> (`360ms`), <kbd>--application-height</kbd> (`100dvh`), <kbd>--application-menu-surface</kbd>, <kbd>--application-menu-surface-stroke</kbd>, <kbd>--application-menu-width</kbd> (`300px`), <kbd>--application-menu-width-collapsed</kbd>, <kbd>--application-side-width</kbd> (`300px`), <kbd>--application-surface</kbd> and <kbd>--application-top-height</kbd> (`60px`).

The overlay and snackbar tokens have no value on `:root`; Flux falls back to the default when you leave them unset. Set them on `:root` for every overlay, or on one overlay through its `style` or `class`:

```vue
<FluxOverlay style="--overlay-width: 960px">
    <!-- ... -->
</FluxOverlay>
```

The application tokens live on `:root` like the rest. The table and card list tokens are declared on the component itself, so override them on that element rather than on an ancestor.

## Overriding tokens

All tokens are regular CSS custom properties, so you can override them: semantic and intent tokens at any level, globally or on a subtree, and palette stops on `:root`.

### Reshading the whole interface

The semantic and intent layers are built out of `var(--palette-*)` references, so replacing a scale changes every token built on it.

```scss
:root {
    --palette-gray-500: oklch(.6411 .0342 60);   /* A warm gray instead of a cool one. */
    --palette-gray-600: oklch(.5199 .0408 60);
    /* ...and so on for the rest of the scale. */
}
```

That reaches both themes. Light mode maps its surfaces and text straight onto the stops. Dark mode needs about ten neutral steps between `L .15` and `L .42`, where the scale has four, so it does not use the stops. Those steps take their lightness from a ramp solved against a contrast target, and their hue and chroma from `--palette-gray-500`. When you recolor the scale, dark mode follows. When you change the lightness of a stop, dark mode keeps its own, because the contrast targets depend on that ramp.

The same holds for the five colored intents, where `soft`, `soft-hover` and `border` are anchored to stop 500 of their own scale in dark.

> [!NOTE]
> Palette overrides belong on `:root`. A semantic token is declared there too, so it is substituted at that point and a palette override further down the tree arrives too late. Overriding a *semantic* token on a subtree does work, because those are read at the point of use.

### Retheming one thing

To change a single role rather than a whole scale, override the token itself. `--primary-solid` is stop 600 in light but stop 500 in dark, so a new accent is clearest written out per theme.

```scss
:root {
    --primary-solid: light-dark(#0070f3, #4d9bff);
    --primary-solid-hover: light-dark(#0059c4, #7ab4ff);
    --primary-on-solid: light-dark(#ffffff, #0a1220);
}

.my-card {
    --surface: var(--primary-soft);
    --surface-stroke-out: var(--primary-border);
    --surface-stroke: var(--primary-border);
}
```

Overriding a semantic token on a subtree gives a section its own surface without a global change.

The two stroke tokens cover different lines. An elevation level draws its border with `--surface-stroke-out`, so a pane keeps its ordinary border until you override that one. `--surface-stroke` is the opaque line inside it: separators, table rules, input borders. Override one of them, or both as above.

### A custom color for one component

A component with a `color` prop styles itself against six local roles: <kbd>--intent-solid</kbd>, <kbd>--intent-muted</kbd>, <kbd>--intent-soft</kbd>, <kbd>--intent-soft-hover</kbd>, <kbd>--intent-border</kbd> and <kbd>--intent-text</kbd>. That contract is public, and it is the supported way to give one component a color outside the six intents. The `color` prop sets the roles on the component's root with a single class, so set yours on the same element with a selector that outranks it, or inline.

```css
.badge-brand.badge-brand {
    --intent-muted: #7c3aed;
    --intent-soft: light-dark(#f3ecfe, #2a1a4a);
    --intent-border: light-dark(#dccbfb, #4b2f86);
    --intent-text: light-dark(#5b21b6, #c4a8fb);
}
```
