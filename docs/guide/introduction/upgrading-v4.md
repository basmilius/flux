---
outline: deep
---

# Upgrading to v4

This major rebuilds the color layer, puts every package behind the same `vue-i18n` translations, and turns the application side panel into something you drive with a model. It is also the release that freezes the public API, so many props, models and events were renamed to one consistent scheme. An application that never reached into a custom property mostly has those renames to work through. The rest is worth a read in the order below, which runs from what fails quietly to what fails at the type checker.

| Area                                                      | What changed                                                                        | Concerns you if                                            |
|-----------------------------------------------------------|-------------------------------------------------------------------------------------|------------------------------------------------------------|
| [Control sizes](#control-sizes-and-pane-spacing)          | Buttons and fields are 36px high, panes use 15px spacing.                           | Your layout depends on the height of a control.            |
| [Colors](#colors)                                         | The palette moved behind `--palette-*` and both themes resolve via `light-dark()`.  | You read or declared one of the color custom properties.   |
| [Translations](#every-package-speaks-the-same-way)        | `vue-i18n` is a peer dependency of every package that renders text.                 | You render any Flux component.                             |
| [Application side](#the-side-panel-carries-its-own-state) | `FluxApplicationSide` takes `v-model:is-visible` and covers the content below `lg`. | You render a side panel.                                   |
| [Kanban](#kanban-move-events-carry-a-swimlane)            | `move` and `canMove` carry the swimlane an item came from.                          | You annotate the move event with its type.                 |
| [Package exports](#a-package-hands-out-less)              | The injection keys and English dictionaries of `application` and `flow` are internal. | You import one of them by name.                            |
| [Moved composables](#generic-composables-come-from-basmilius-common-now) | Generic composables left `@flux-ui/internals` for `@basmilius/common`.  | You import `useEventListener` and friends from internals.  |
| [Renames](#components-props-and-events)                   | Boolean props start with `is` or `has`, and models, events and slots were renamed.  | You render almost any Flux component.                      |
| [Icons](#icons)                                           | `fluxRegisterIcons` is gone and the icon types carry the `Flux` prefix.             | You register icons.                                        |
| [Functions and types](#functions-and-types)               | `showSnackbar` always returns a promise; several types were removed.               | You call the store functions or import the types.          |
| [Statistics](#statistics)                                 | Sparkline, meter and chart data props and types were renamed.                       | You use `@flux-ui/statistics`.                             |
| [Application menu](#the-application-menu-separates-desktop-and-mobile) | `isMenuCollapsed` is desktop only, the mobile menu has `isMenuOpen`.   | You drive the application menu yourself.                   |
| [CSS](#css-class-names-and-custom-properties)             | Class names are part of the contract; some tokens and keyframes were renamed.       | You style Flux through its classes or custom properties.   |
| [New keys](#new-translation-keys)                         | Keys were added, none were removed or renamed.                                      | You keep a translation map of your own.                    |
| [New dependencies](#new-dependencies)                     | `vue-i18n`, `@basmilius/common` and `@basmilius/utils` are peers.                   | Your package manager does not install peers.               |

::: tip Already on 4.0.0-beta.27?
The step to beta.28 has its own instructions, written for a coding agent. Give it this prompt:

```text
Upgrade this app from Flux UI 4.0.0-beta.27 to 4.0.0-beta.28.
Follow https://raw.githubusercontent.com/basmilius/flux/4.0.0-beta.28/docs/public/upgrade/4.0.0-beta.28.md from top to bottom.
```

The document covers every rename, removal and behavior change in that step, and the checks to run afterwards. It comes with a [codemod](https://raw.githubusercontent.com/basmilius/flux/4.0.0-beta.28/docs/public/upgrade/4.0.0-beta.28.codemod.ts) that applies the renames. Coming from v3 or an earlier beta, use this page instead.
:::

## Control sizes and pane spacing

Standard buttons and single-line form fields are now 36px high. Button sizes
small, medium, large and xl use 30, 36, 42 and 48px respectively; condensed fields
use 30px. Segmented control items follow the same small, medium and large heights;
the surrounding control adds 6px for padding and borders.
Multi-value fields can grow when their contents wrap.

Menu items and menu controls use a 36px minimum height, or 42px in large menus.
This also applies to application menus and select options. Taller content can
still expand the row.

Pane headers, bodies, footers and inset media use 15px spacing. Tables and tab bars
inside panes share that horizontal inset. Action panes use twice the pane padding
(30px by default). These dimensions can be overridden with
`--control-height-small`, `--control-height-medium`, `--control-height-large`,
`--control-height-xlarge` and `--pane-padding`.

Form fields use 9px horizontal text padding, table cells use 9px vertical padding,
and buttons have a 9px gap. The default icon size is 18px. Application top bars
are 60px high, with 18px horizontal insets shared by content, tabs and full-width
tables.

## Colors

The color layer was rebuilt. Components look after themselves, so what changed is the part you were allowed to reach into: the palette custom properties, and how dark mode arrives at its values.

::: danger This breaks quietly
A removed custom property is not an error. Reading `--gray-200` now resolves to nothing and paints as though the declaration were never written, so a border disappears instead of turning the wrong color. Nothing warns you, in the browser or at build time. Find them before you upgrade:

```sh
# Every read of a removed stop.
grep -rnE 'var\([[:space:]]*--(gray|primary|danger|info|success|warning)-(25|50|100|200|300|400|500|600|700|800|900|950)\b' src

# Every declaration of one, which is how an application reshades the scale.
grep -rnE '(^|[^-[:alnum:]])--(gray|primary|danger|info|success|warning)-(25|50|100|200|300|400|500|600|700|800|900|950)[[:space:]]*:' src
```

Run both. The second one is the easier miss: an application that reshaded Flux by declaring the scale keeps compiling, keeps validating, and silently stops reshading anything.

A Sass loop over your color names and a template literal in JavaScript both hide the same reference behind interpolation, where neither pattern will find it. Those are worth a pass by hand.
:::

### The palette moved behind a prefix

Every stop is now `--palette-<scale>-<stop>`. The six scales and their twelve stops are otherwise unchanged in name and in count, so this rename is mechanical:

```scss
/* Before */  --gray-700
/* After  */  --palette-gray-700
```

It is also the option to reach for last. The stop you were reading almost certainly has a role above it, and that role is what dark mode is calibrated on.

### From a stop to a role

The table below is the substitution that was applied across the library itself. It reads the way light mode used to, which is where these mappings came from.

| Was                                               | Now                                                               | Where                                                                                       |
|---------------------------------------------------|-------------------------------------------------------------------|---------------------------------------------------------------------------------------------|
| <kbd>--gray-25</kbd>                              | <kbd>--surface</kbd>                                              | A card, a pane, a menu.                                                                     |
| <kbd>--gray-50</kbd>                              | <kbd>--surface-sunken</kbd>, <kbd>--surface-hover</kbd>           | A strip inside a card, or a row under the pointer.                                          |
| <kbd>--gray-100</kbd>                             | <kbd>--surface-canvas</kbd>, <kbd>--surface-active</kbd>          | The ground a board is drawn on, or a row being pressed.                                     |
| <kbd>--gray-200</kbd>, <kbd>--gray-300</kbd>      | <kbd>--surface-stroke</kbd>, <kbd>--surface-stroke-hover</kbd>    | Separators, table rules, input borders.                                                     |
| <kbd>--gray-500</kbd>, <kbd>--gray-600</kbd>      | <kbd>--foreground-subtle</kbd>, <kbd>--foreground-secondary</kbd> | Decoration and supporting copy. Subtle is the one rung not held to AA, so keep copy off it. |
| <kbd>--gray-700</kbd>, <kbd>--gray-900</kbd>      | <kbd>--foreground</kbd>, <kbd>--foreground-prominent</kbd>        | Body text and headings.                                                                     |
| <kbd>--primary-600</kbd>                          | <kbd>--primary-solid</kbd>                                        | A filled button or a checked box. Pair it with <kbd>--primary-on-solid</kbd> for the label. |
| <kbd>--primary-700</kbd>                          | <kbd>--primary-text</kbd>                                         | Colored text, on the surface or on its own soft fill.                                       |
| <kbd>--primary-50</kbd>, <kbd>--primary-100</kbd> | <kbd>--primary-soft</kbd>, <kbd>--primary-soft-hover</kbd>        | A tinted chip, notice or table row.                                                         |
| <kbd>--primary-200</kbd>                          | <kbd>--primary-border</kbd>                                       | The edge of that tint.                                                                      |

All six intents carry the same nine roles, gray included, so `--danger-solid` and `--success-soft` are spelled exactly like their primary counterparts. See [Design tokens](./design-tokens) for the full list.

### Dark mode no longer mirrors the palette

The old palette flipped: `--gray-950` was near-black in light and near-white in dark, and a component picked one stop for both. That is gone. A stop is now absolute, the same color in either theme, and the semantic and intent layers pick per theme through [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark).

Two consequences worth knowing before you port anything.

A token that was mirrored has no single replacement. `--gray-950` as text meant near-black in light and near-white in dark, which is `--foreground-prominent`, not `--palette-gray-950`. Translating the stop rather than the intent gets you near-black text on a near-black surface.

And dark mode now follows `color-scheme` rather than an attribute Flux reads itself, so the `dark` attribute works on any element and nests. A dark section on a light page needs no extra styling, and native UI (scrollbars, `<select>` popups, autofill) follows along. See [Dark mode](./dark-mode).

### Palette overrides belong on `:root`

If you reshade Flux by overriding the scale, the declarations have to sit on the root element. A semantic token is declared on `:root` and substitutes its `var(--palette-*)` right there, so an override further down the tree arrives too late and changes nothing at all.

```scss
:root {
    --palette-gray-500: oklch(.6411 .0342 60);
    --palette-gray-600: oklch(.5199 .0408 60);
    /* ...and so on for the rest of the scale. */
}
```

Overriding a *semantic* token on a subtree does still work, because those are read at the point of use. That is the tool for giving one section its own surface.

One shape the absolute palette cannot express: a `[dark]` block that swaps a warm light scale for a cool dark one. Dark inherits the hue light picked. When a theme really needs two hues, override the semantic tokens with `light-dark()` instead of the scale.

### Also removed

| Token                                                                                           | Replacement                                                                                                           |
|-------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------|
| <kbd>--overlay-strong</kbd>                                                                     | <kbd>--surface-inverse</kbd>, which is what the tooltip moved to.                                                     |
| <kbd>--intent-solid-hover</kbd>, <kbd>--intent-solid-active</kbd>, <kbd>--intent-on-solid</kbd> | Only relevant if you build against the Sass mixins. Read <kbd>--&lt;color&gt;-solid-hover</kbd> and friends directly. |
| <kbd>--chart-primary</kbd>, <kbd>--chart-secondary-1</kbd>, <kbd>--chart-secondary-2</kbd>      | <kbd>--chart-1</kbd> and the seven after it. See below.                                                               |

The focus ring is worth its own line, because it used to be reachable by accident. It read `--primary-600` directly, so an application that reshaded primary moved the ring along with it. It now reads <kbd>--focus-ring</kbd>, with <kbd>--focus-ring-transparent</kbd> for its resting state, both held to a contrast of at least 3 against every elevation level. Recoloring the ring is a matter of overriding those two on `:root`.

### Chart colors are their own layer now

`@flux-ui/statistics` used to derive its series colors from the primary and gray scales: `--chart-1` was `--chart-primary` was `--primary-700`, and the two `--chart-secondary-*` tokens were gray stops. A chart therefore inherited whatever the palette did, including the mirroring, and four series was as far as it went.

Charts now have a token layer of their own, solved per theme against the surface a series is actually drawn on:

- `--chart-1` through `--chart-8`, ordered by prominence. Spend them in order.
- `--chart-ramp-1` through `--chart-ramp-4` for a sequential ramp.
- `--chart-colorful-1` through `--chart-colorful-17` when eight categories are not enough.
- `--chart-positive`, `--chart-negative`, `--chart-grid`, `--chart-label` and `--chart-on-fill`.

`--chart-1` through `--chart-4` kept their names but not their values: they were a monochrome primary ramp and are now a four-hue categorical set. `--chart-primary` and the two `--chart-secondary-*` tokens are gone, so an override on one of them does nothing.

The two exported constants kept their names and nothing else. `CHART_COLORS` holds eight entries instead of four, and `CHART_COLORFUL_COLORS` holds `var(--chart-colorful-*)` references where it used to hold seventeen fixed hex values, none of which survives unchanged. Expect every chart to look different after upgrading, including one that names its colors explicitly. The reference form resolves anywhere CSS does, which is everywhere a Flux chart draws; it does not resolve if you were passing those values to a canvas fill or an export path of your own.

See [Chart colors](../../statistics/introduction/colors) for the full layer.

### Checking your own colors

The contrast contract only covers the tokens Flux ships. If you reshade the palette, the numbers move with it, and a brand color owes you nothing: a mid green or a bright amber at stop 600 does not carry white text.

Two checks catch most of it. Measure `--primary-on-solid` against `--primary-solid` (the label on a filled button), and `--primary-text` against `--surface` (colored text on a card). Both should clear 4.5:1 in both themes. If the fill fails, give `--primary-on-solid` a color that survives on it, or point `--primary-solid` and its two states at darker stops of the same scale. Darkening the stops themselves is the worst of the three, since every other role reads them too.

## CSS class names and custom properties

Flux compiles its CSS module classes without a hash and without a prefix, so `.paneFooter` in the source is `.pane-footer` in the published stylesheet. Apps style Flux through those names, from plain CSS or with `:local(.paneFooter)` in a CSS module that compiles the same way. From 4.0.0 on, those class names are part of the contract: renaming or removing one is a breaking change and waits for a major.

Like a color token, a stale class name fails quietly. The selector matches nothing and the override stops applying. If you come from an early 3.x release, two names changed: `.toggle` is `.formToggle`, and `.stack` with `.isFill` no longer exists.

Flux component styles now live in the cascade layer `flux-component`, which comes after `flux-reset` and `flux-base`. Any unlayered rule in your app wins over a Flux component style regardless of specificity, so an override no longer has to match or outweigh the Flux selector. The other side of that is a global element rule in your app, such as `h2 { ... }` or `button { ... }`. It now reaches into Flux components, where it used to lose to a class selector. Put such rules in a layer of your own and declare it before the Flux layers, in a stylesheet that loads before Flux:

```css
@layer app-base, flux-reset, flux-base, flux-component;

@layer app-base {
    h2 {
        font-size: 1.5rem;
    }
}
```

An `!important` in your app also no longer beats the few `!important` declarations inside Flux, because important declarations reverse the layer order.

Three classes are now scoped to their component. `.isCollapsible` only applies together with `.breadcrumbList`, `.isPacked` only together with `.masonry`, and the `.isActive` of the visuals glow layer only together with `.glowLayer`. They used to be bare selectors, which styled any element in the app that happened to carry the same class.

The snackbar container has `pointer-events: none`, and each snackbar inside it turns pointer events back on. The empty area around the snackbars no longer blocks clicks on the page below.

### Custom properties

| Was                              | Now                                                    |
|----------------------------------|--------------------------------------------------------|
| <kbd>--control-height-xl</kbd>   | <kbd>--control-height-xlarge</kbd>                     |
| <kbd>--swift-out</kbd>           | <kbd>--swift-out-curve</kbd>                           |
| <kbd>--font-serif</kbd>          | Removed. Nothing in Flux read it.                      |

Three new properties are read with a fallback, so they do nothing until you set them: <kbd>--overlay-width</kbd> overrides the width of an overlay, <kbd>--overlay-max-height</kbd> its maximum height, and <kbd>--snackbar-offset</kbd> the distance of the snackbars from the bottom on small screens.

### Keyframes

Every keyframe name now starts with `flux`, so it cannot collide with an animation of your own. A plain `open` or `spinner` used to clash with any app that declared the same name. If you reused one by name, rename the reference. The names below are the ones in the published stylesheet, which compiles keyframes to kebab case like the classes:

| Was                                                     | Now                                                               |
|---------------------------------------------------------|-------------------------------------------------------------------|
| `open`, `close`                                         | `flux-flyout-open`, `flux-flyout-close`                           |
| `spinner`                                               | `flux-spinner`                                                    |
| `command-palette-in`, `command-palette-out`             | `flux-command-palette-in`, `flux-command-palette-out`             |
| `command-palette-backdrop-in`, `command-palette-backdrop-out` | `flux-command-palette-backdrop-in`, `flux-command-palette-backdrop-out` |
| `comment-typing`                                        | `flux-comment-typing`                                             |
| `drop-zone-border-animation`                            | `flux-drop-zone-border`                                           |
| `focal-point-preview`                                   | `flux-focal-point-preview`                                        |
| `progress-bar-indeterminate`, `progress-bar-value`      | `flux-progress-bar-indeterminate`, `flux-progress-bar-value`      |
| `progress-ring-spin`, `progress-ring-pulse`             | `flux-progress-ring-spin`, `flux-progress-ring-pulse`             |
| `skeleton-shimmer`, `skeleton-pulse`                    | `flux-skeleton-shimmer`, `flux-skeleton-pulse`                    |

## Every package speaks the same way

`vue-i18n` is now a peer dependency of every Flux package that renders text, and each one asks for its keys under the shared `flux` root: `flux.*` for the components, and `flux.ai.*`, `flux.application.*` and `flux.flow.*` for the siblings. A key you did not translate falls back to the English the package ships with, so the strings you never touch keep reading the way they did.

Two things to check.

Your i18n instance has to be created with `legacy: false`, since Flux reads the global scope through `useI18n`. And where a component used to take a label as a prop for lack of anything better, such as the six on `FluxFlowControls` and `close-label` on `FluxApplicationSide`, that prop is now an override on top of the translation rather than the only way in. Setting it still wins.

`@flux-ui/statistics` renders no text of its own, but it does put the series names, slice labels and axis names you hand it through the same translations, which is what it did before v4. A name without a message behind it is rendered exactly as it was given.

[Translations](./translations) covers the setup and lists every string, with the sibling packages on their own pages.

## A package hands out less

`@flux-ui/application` and `@flux-ui/flow` used to re-export their whole data folder, which put a few things in your reach that were never meant for it. Both now name what they hand out, so five exports are gone:

| Package                | No longer exported                                                                      |
|------------------------|-----------------------------------------------------------------------------------------|
| `@flux-ui/application` | `FluxApplicationInjectionKey`, `english`                                                |
| `@flux-ui/flow`        | `FluxFlowInjectionKey`, `FluxFlowNodeInjectionKey`, `FluxFlowPlacementInjectionKey`, `english` |

Only these five names fail there, and they fail at the type checker rather than at runtime.

`FluxFlowEdgeLayerInjectionKey` stays, because it is the one a consumer is meant to provide: give it `'under'` or `'over'` and the edges paint below or above the nodes.

If you reached for an injection key to read a controller, there is no replacement: that state is internal, and a component that depended on it was depending on something that could move under it.

### The translate composable is internal

`useTranslate` is gone from every package, and so are the dictionary types behind
the per-package variants: `FluxAiTranslate`, `FluxAiTranslation`,
`FluxApplicationTranslate`, `FluxApplicationTranslation`, `FluxFlowTranslate` and
`FluxFlowTranslation`. The dictionary is how the components resolve their own
strings, and exposing it made an implementation detail part of the contract.

What you lose is the fallback: reaching for `flux.cancel` through your own
`useI18n()` returns the raw key unless you translated it yourself. So put the
strings you want in your own translation files. `FluxTranslate` and
`FluxTranslation` do stay exported, because `defineFilter` hands your factory a
context carrying one.

### Two composables changed name

- `useFluxFlowInjection` is `useFlowInjection`. An injection composable does not
  repeat the `Flux` prefix.
- In `@flux-ui/visuals`, `BorderBeamVariant`, `HighlighterVariant` and
  `HighlighterGroupProps` are `FluxVisualBorderBeamVariant`,
  `FluxVisualHighlighterVariant` and `FluxVisualHighlighterGroupProps`. They were
  the only three types in the public barrel without the prefix.

### Generic composables come from `@basmilius/common` now

`@flux-ui/internals` no longer carries `useEventListener`, `useInView`,
`usePointerDrag`, `useScrollPosition`, `useSpring`, `useWheelDrag`,
`animationFrameDebounce`, `prefersReducedMotion` or `unrefTemplateElement`.
Nothing about them is specific to a component library, so they live in
[`@basmilius/common`](https://github.com/basmilius/packages) and
`@basmilius/utils`, and Flux imports them from there like anyone else. Change the
import and you are done, with three things to know:

- `unrefTemplateElement` is called `unwrapElement`. The `TemplateRef` and
  `TemplateElement` types stay in `@flux-ui/internals`.
- `useEventListener` has no `{passive: true}` default any more. A scroll or wheel
  listener that wants to be passive has to say so.
- `useInView` takes an explicit option list (`initial`, `root`, `rootMargin`,
  `threshold`, `once`) instead of extending `IntersectionObserverInit`, so
  `scrollMargin` is silently dropped if you passed it.
- `useEventListener` narrowed its target from any `EventTarget` to
  `HTMLElement | Window | Document`. An `SVGElement` ref attaches nothing now. It
  also calls `onScopeDispose`, so calling it outside a component scope warns.
- `unwrapElement` returns `null` for an unresolved ref where
  `unrefTemplateElement` returned `undefined`. `??` and a falsy check are
  unaffected; `=== undefined` is not.

`useScrollPosition` also reads the position on mount rather than during setup,
which is what fixes the hydration mismatch it used to cause. Three consequences:
it reports `0` for one tick longer, a component that renders a transition from it
now animates in on an already-scrolled page instead of just being there, and it
needs a component instance - called from a store or at module scope it warns and
stays at `0`.

`FluxExpandable` and `FluxExpandablePane` call Vue's `useId()` one time more than
before, which shifts every later `useId()` in your app by one. Only visible if you
snapshot generated ids. `FluxVisualAnimatedColors` without an explicit `seed` also
draws a different pattern than in v3, because the seed is now derived from that id
rather than from the instance uid.

### The injection types are exported now

If you build your own item inside a `FluxKanban`, a calendar view or a table, the
context you receive is finally nameable: `FluxTableInjection`,
`FluxCalendarInjection`, `FluxKanbanInjection`,
`FluxFormCheckboxGroupInjection`, `FluxFormRadioGroupInjection`,
`FluxSegmentedControlInjection` and `FluxTabBarInjection`, along with the helper
types they use.

## The side panel carries its own state

`FluxApplicationSide` used to be a column you either rendered or did not. It now takes `v-model:is-visible` and a `close-label`, and below `lg` it stops pushing the content aside and starts covering it, behind a scrim that closes it.

```vue
<FluxApplication>
    <template #side>
        <FluxApplicationSide v-model:is-visible="isSideVisible"><!-- [!code focus] -->
            <!-- ... -->
        </FluxApplicationSide>
    </template>
</FluxApplication>
```

The model defaults to `true`, so a panel that was always on screen stays that way and a wide viewport needs no change at all. What does change is a narrow one: the panel is reachable there now, where it used to be hidden outright.

Drive it with the model rather than with `v-if`. The panel stays mounted and slides away, so it travels over the same duration as the padding the shell gives back, and a hidden panel is `inert` and out of the tab order. See [Side](../../application/components/side).

## The application menu separates desktop and mobile

`isMenuCollapsed` used to mean two things: the collapsed rail on a wide viewport and the closed offcanvas menu on a narrow one. It now only means the desktop rail. The mobile offcanvas has its own `isMenuOpen` on the application injection. `useApplicationMenu` adds `isMenuExpanded`, which reads and writes whichever of the two applies at the current viewport, and its `open`, `close` and `toggle` go through it.

If you style the mobile menu, the hook changed with it. A closed offcanvas menu used to carry `[data-collapsed]`. Now an open one carries `[data-open]`, and `[data-collapsed]` only describes the desktop rail. The `data-application-menu-open` attribute on `<html>` follows the offcanvas too, so it is only set while the mobile menu is open; it used to be set whenever the menu was not collapsed, on a wide viewport as well.

The injection renamed `showDesktopMenuToggle` to `isDesktopMenuToggleVisible`, after the prop on `FluxApplication`.

`FluxApplicationContent` has a new `is-bounded` prop that bounds the content to the viewport height, so its children scroll inside it instead of the page. See [Content](../../application/components/content).

## Kanban move events carry a swimlane

`FluxKanban` learned swimlanes, and the payload grew with them. `move` and `canMove` now carry `FluxKanbanSwimlaneMoveEvent`, which is `FluxKanbanMoveEvent` plus an optional `fromSwimlaneId` and `toSwimlaneId`.

```ts
import type { FluxKanbanSwimlaneMoveEvent } from '@flux-ui/types';

function onMove(event: FluxKanbanSwimlaneMoveEvent): void { // [!code focus]
    // ...
}
```

A handler that never annotated the event needs no change, and a board without swimlanes emits exactly what it emitted before, down to the absent keys. Only an explicit `FluxKanbanMoveEvent` annotation, on a handler or on a `canMove` callback, has to be widened.

One combination is refused rather than guessed: `has-reorderable-columns` is ignored on a board with swimlanes, because a move-column event cannot tell a single lane apart from the whole board. Flux warns when it sees both.

## Components, props and events

The public API freezes at 4.0.0, and this release used the last chance to make names consistent. Most of what follows is a rename. With strict template type checking (`vue-tsc` with `strictTemplates`) every old prop name is an error. Without it, Vue passes an unknown prop through as an HTML attribute, so the component quietly falls back to its default. Search your templates for each old name.

### Removed and renamed components

| Was                   | Now                                                                                        |
|-----------------------|--------------------------------------------------------------------------------------------|
| `FluxFormTime`        | [`FluxFormTimeInput`](../../components/form/time-input)                                    |
| `FluxPublishButton`   | Removed, without a replacement.                                                            |

### Boolean props start with `is` or `has`

A boolean prop now reads as a question. The exceptions are native attribute names such as `disabled`, and the verb phrases `save-on-blur`, `pause-on-hover`, `as-child` and `no-wrap`.

| Component                                     | Was                          | Now                               |
|-----------------------------------------------|------------------------------|-----------------------------------|
| `FluxBadge`                                   | `colored`, `dot`             | `is-colored`, `has-dot`           |
| `FluxTag`                                     | `dot`                        | `has-dot`                         |
| `FluxBoxedIcon`                               | `rounded`                    | `is-rounded`                      |
| `FluxText`                                    | `tabular`, `truncate`        | `is-tabular`, `is-truncated`      |
| `FluxProse`                                   | `container`                  | `is-contained`                    |
| `FluxSplitButton`                             | `flyout-is-auto-width`       | `is-flyout-auto-width`            |
| `FluxPagination`                              | `arrows`                     | `has-arrows`                      |
| `FluxKanban`                                  | `reorderable-columns`        | `has-reorderable-columns`         |
| `FluxCalendar`                                | `draggable`                  | `is-draggable`                    |
| `FluxCalendarItem`                            | `all-day`                    | `is-all-day`                      |
| `FluxFormRating`                              | `clearable`, `allow-half`    | `is-clearable`, `is-half-allowed` |
| `FluxFormTagsInput`                           | `allow-duplicates`           | `is-duplicates-allowed`           |
| `FluxInlineEdit`                              | `multiline`                  | `is-multiline`                    |
| `FluxFormRepeater`                            | `can-add`, `can-remove`      | `is-addable`, `is-removable`      |
| `FluxSegmentedControl`, `FluxMenuControl`     | `is-fill`                    | `is-filled`                       |
| `FluxApplication`                             | `show-desktop-menu-toggle`   | `is-desktop-menu-toggle-visible`  |
| `FluxStatisticsComparison`                    | `show-delta`                 | `is-delta-visible`                |

### Models

Something that expands and collapses takes `v-model:is-expanded`, and something that opens and closes takes `v-model:is-open`.

| Component                                     | Was                                                    | Now                                                         |
|-----------------------------------------------|--------------------------------------------------------|-------------------------------------------------------------|
| `FluxExpandable`, `FluxExpandablePane`        | prop `is-opened`, event `toggle`                       | `v-model:is-expanded`                                       |
| `FluxExpandable`, `FluxExpandablePane`        | slot prop and exposed `isOpen`                         | `isExpanded`                                                |
| `FluxMenuCollapsible`                         | `v-model:is-opened`, event `toggle`, exposed `isOpen`  | `v-model:is-expanded`, exposed `isExpanded`                 |
| `FluxTableTreeCell`                           | event `toggle`                                         | `v-model:is-expanded`                                       |
| `FluxCardListGroup`, `FluxCardListItem`       | `v-model:expanded`                                     | `v-model:is-expanded`                                       |
| `FluxKanbanSwimlane`                          | `v-model:is-collapsed`                                 | `v-model:is-expanded`, so the value is inverted             |
| `FluxTour`                                    | `v-model:active`                                       | `v-model:is-active`                                         |
| `FluxSwipeActions`                            | `v-model:open`                                         | `v-model:open-side`                                         |
| `FluxFader`                                   | event `update`                                         | `v-model:current`                                           |
| `FluxFilterBar`                               | `v-model:search`                                       | `v-model:search-query`                                      |

### Other props, events and slots

| Component                    | Was                                           | Now                                                                    |
|------------------------------|-----------------------------------------------|------------------------------------------------------------------------|
| `FluxFocalPointEditor`       | model `[number, number]`                      | model `{x, y}`, typed `FluxFocalPointObject`                           |
| `FluxPaneMedia`              | `image-focal-point` as `[number, number]`, `image-url` | `image-focal-point` as `FluxFocalPointObject`, `image-src`    |
| `FluxGalleryItem`            | `url`                                         | `src`                                                                  |
| `FluxOverflowBar`            | `alignment`                                   | `align`                                                                |
| `FluxTreeView`               | event `click`                                 | event `select`                                                         |
| `FluxMenuFlyout`             | slot `trigger`                                | slot `opener`                                                          |
| `FluxDropZone`               | `select-multiple` with a `FileList`           | `select-multiple` with a `File[]`                                      |
| `FluxFormRating`             | event `change`                                | Removed. Listen to `update:model-value`.                               |
| `FluxMenu`, `FluxContextMenu`| `debug-cone`                                  | Removed.                                                               |

### Props that did nothing

These props were accepted and never read. They are removed, so a value a template still passes falls through as an HTML attribute:

- `name` on `FluxFormSelect`, `FluxFormSelectAsync`, `FluxFormCombobox`, `FluxFormTimeZonePicker`, `FluxFormTreeViewSelect`, `FluxFormSlider`, `FluxFormRangeSlider`, `FluxFormFader` and `FluxFormRangeFader`.
- `is-loading` and `error` on `FluxFormSlider`, `FluxFormRangeSlider`, `FluxFormFader` and `FluxFormRangeFader`.
- `is-loading` on `FluxFormPinInput`.
- `auto-focus` on `FluxFormTreeViewSelect`.
- `name`, `auto-focus` and `is-loading` on `FluxFormDateRangeInput`.

### Behavior that changed

- `FluxStepperSteps` counts `current` from 0, like the `activate` event already did. Subtract one from the value you pass.
- `FluxDatePicker` types its model as `DateTime | [DateTime, DateTime] | null`. A range now ends at `endOf('day')` in every `range-mode`; in `range` mode it used to end at `startOf('day')` of the last day.
- `FluxFormInput` types its model as `DateTime | string | number | null`.
- `FluxFormCheckbox` types its model as `boolean | null`, where `null` is the indeterminate state. A handler typed `(value: boolean) => void` no longer type checks.
- With strict types, a model without a default emits its value with `| undefined`, so a handler for `update:model-value` has to accept it.
- `FluxFormDateTimeInput` sets the seconds of the value to 0.
- A `FluxTableRow` with `to` or `href` is followed as a link and does not emit `row-click`.
- `FluxPressable` with `component-type="none"` renders a plain `<div>` without `role="button"`, without a `tabindex` and without Enter and Space activation. A `<button>` it renders gets `type="button"` unless you pass another type, so it no longer submits a surrounding form by accident.
- Escape closes the dialogs of `showAlert`, `showConfirm` and `showPrompt`. A confirm or prompt closed that way resolves as cancelled, with `false`.
- `FluxFilter` and `FluxFilterBar` write a new object to their model instead of changing the one you passed. Bind them with `v-model`, or listen to `update:model-value`; code that relied on the object being mutated in place sees no change.

## Icons

`fluxRegisterIcons` is gone. Register icons through `configureIcons`, which also sets the render mode and the icon styles:

```ts
import { configureIcons } from '@flux-ui/components';

configureIcons({icons}); // [!code focus]
```

The icon types carry the `Flux` prefix now:

| Was                     | Now                          |
|-------------------------|------------------------------|
| `Icon`                  | `FluxIconDefinition`         |
| `Icons`                 | `FluxIconDefinitions`        |
| `IconConfig`            | `FluxIconConfig`             |
| `IconRegistry`          | `FluxIconRegistry`           |
| `IconRenderMode`        | `FluxIconRenderMode`         |
| `ConfigureIconsOptions` | `FluxConfigureIconsOptions`  |

`iconRegistry` and `iconConfig` are no longer exported. To read a registered icon, call the new `getIcon(name)`.

## Functions and types

- `showSnackbarSync` is gone. `showSnackbar(options: FluxSnackbarOptions)` always returns a `Promise<void>` that resolves when the snackbar closes. A `duration` of `0` or `Infinity` keeps the snackbar open until it is closed.
- `getExposedRef` is gone from `@flux-ui/internals`.
- `useFocusTrapLock` in `@flux-ui/internals` takes `isActive` instead of `autoFocus`, and the default flipped from `false` to `true`. The lock joins the stack when `isActive` turns true, so the stack follows the order in which traps open.
- These types are removed: `FluxFilterBase`, `FluxFilterItem`, the five `FluxFilter*Entry` types, `FluxMaybePromise` and `FluxStatisticsChartTreemapSeries`.

## Statistics

| Was                                                   | Now                                         |
|-------------------------------------------------------|---------------------------------------------|
| `FluxStatisticsSparkline` prop `options`              | `advanced-options`                          |
| `FluxStatisticsSparkline` prop `series`               | `data`, a `readonly number[]`               |
| `FluxStatisticsMeter` prop `sub-title`                | `subtitle`                                  |
| `FluxStatisticsPercentageBarItemObject.displayValue`  | `formatted`                                 |
| `FluxStatisticsChartPieSlice.label`                   | `name`                                      |
| `ChartTooltipValueFormatter`                          | `FluxStatisticsChartTooltipValueFormatter`  |
| `SharedTooltipItem`                                   | `FluxStatisticsChartTooltipItem`            |

The package no longer exports its chart plumbing: `useChartBaseSetup`, `useChartHoverSync`, `useChartSeriesSetup`, `useChartSlicesSetup`, `useTracker`, `createChartLegendContext`, the four statistics injection keys, and the types `ElementRef`, `Translator`, `ChartLegendItem`, `ChartLegendContext`, `ChartLegendItemBuilder`, `ChartHoverSyncMode`, `ChartSeriesShape`, `TrackerContext`, `TrackerGroupContext`, `UseChartBaseSetupReturn`, `UseChartHoverSyncOptions`, `UseChartSeriesSetupOptions`, `UseChartSeriesSetupReturn` and `UseChartSlicesSetupReturn`.

## Flow, visuals and AI

The three packages follow the same naming rules as the components.

| Component                                                  | Was                                   | Now                                       |
|------------------------------------------------------------|---------------------------------------|-------------------------------------------|
| `FluxFlow`                                                 | `interactive`                         | `is-interactive`                          |
| `FluxFlowCard` and the action, condition and trigger cards | `active`                              | `is-active`                               |
| `FluxFlowConnection`                                       | `animated`, `dashed`, `dotted`        | `is-animated`, `is-dashed`, `is-dotted`   |
| `FluxVisualBorderBeam`                                     | `active`, `static-colors`             | `is-active`, `has-static-colors`          |
| `FluxVisualBorderBeam`                                     | variant `sm`, `md`                    | variant `small`, `medium`                 |
| `FluxVisualAnimatedColors`                                 | `static`                              | `is-static`                               |
| `FluxVisualNoise`                                          | `animated`                            | `is-animated`                             |
| `FluxVisualDotPattern`, `FluxVisualGridPattern`            | `glow`                                | `has-glow`                                |
| `FluxVisualSlotText`                                       | `chromatic`                           | `is-chromatic`                            |
| `FluxVisualHighlighter`, `FluxVisualHighlighterGroup`      | `multiline`                           | `is-multiline`                            |
| `FluxVisualHighlighter`                                    | events `shown`, `hidden`              | events `show`, `hide`                     |
| `FluxVisualTextScramble`, `FluxVisualAttention`            | event `finished`                      | event `finish`                            |

The border beam variant classes follow the variant names: `.sm` and `.md` are `.small` and `.medium`, and the custom properties `--beam-sm-blobs` and `--beam-sm-inner` are `--beam-small-blobs` and `--beam-small-inner`.

In `@flux-ui/visuals`, `duration` is in milliseconds on every component. `FluxVisualBorderBeam`, `FluxVisualBorderShine`, `FluxVisualPing` and `FluxVisualTextShimmer` took seconds, so multiply the value you pass by 1000.

In `@flux-ui/flow`:

- `useFlowLayout` and `useFlowTrunkLayout` are `layoutFlow` and `layoutFlowTrunk`. Neither was a composable; both are plain functions you can call anywhere.
- `FluxFlowController`, which `useFlowInjection()` and the exposed `controller` return, is narrowed to the viewport, the bounds, the zoom limits, a read-only `nodes`, `getNode`, the two coordinate conversions and the zoom, fit and `setViewport` methods. The registration methods a node or connection uses are internal.
- These types are no longer exported: `FluxFlowEdgeSpec`, `FluxFlowEdgeRecord`, `FluxFlowBoxRecord`, `FluxFlowPlacementContext`, `FluxFlowPlacementLink`, `FluxFlowNodeContext` and `FluxFlowPortRegistration`.
- `resetZoom` returns to 100% instead of fitting the flow to the viewport. Call `fitView` for that.

In `@flux-ui/ai`, the type `MarkdownCodeProps` is `FluxAiMarkdownCodeProps`.

## New translation keys

The built-in strings of `@flux-ui/components` grew. All 85 keys of v3 are still there under the same name, so an existing translation map keeps working. Many of the new keys belong to components that are new themselves, among them the repeater, swipe actions and the resizable table header.

A key your map does not carry is not a hole: it falls back to the English the package ships with rather than rendering the raw key. [Translations](./translations) lists the full set, read straight from the source.

## New dependencies

| Package                                                                        | Change                                                                  |
|--------------------------------------------------------------------------------|-------------------------------------------------------------------------|
| `@flux-ui/components`, `internals`, `ai`, `application`, `flow`, `visuals`     | `vue-i18n` is a peer dependency.                                        |
| `@flux-ui/ai`, `application`, `flow`, `statistics`, `visuals`                  | `@flux-ui/components` and `@flux-ui/internals` are peer dependencies.   |
| `@flux-ui/components`, `internals`, `application`, `statistics`, `visuals`     | `@basmilius/common` is a peer dependency.                               |
| `@flux-ui/components`, `internals`, `ai`, `flow`, `statistics`, `visuals`      | `@basmilius/utils` is a peer dependency.                                |
| `@flux-ui/components`                                                          | `vue-router` is an optional peer dependency, `^5.6.0`.                  |
| `@flux-ui/application`                                                         | `vue-router` moved from `^5.2.0` to `^5.6.0`.                           |
| `@flux-ui/types`                                                               | `vue` is a peer dependency, and `@types/luxon` a regular one.           |
| `@flux-ui/statistics`                                                          | `lodash-es` is a regular dependency instead of a peer.                  |
| `@flux-ui/application`, `types`                                                | `luxon` is no longer a peer dependency.                                 |
| every package                                                                  | `engines.node` is gone, so no Node version is enforced at install.      |

`luxon` stays a peer of `@flux-ui/components` and `@flux-ui/internals`, so an app still installs it; the other packages reach it through those two. `vue-router` on `@flux-ui/components` is optional: only a `to` that points at a route needs it.

`@flux-ui/internals` and `@flux-ui/components` are peer dependencies of the
packages that build on them, rather than regular dependencies. Both keep
module-level state - the focus trap holds a lock stack, and the overlay store
holds the dialogs, snackbars and their shade opacities - and two copies of that
state is two stacks that cannot see each other. A peer makes your package manager
resolve one copy, and complain when it cannot, instead of quietly installing two.

In practice `bun` and `npm` install peers for you, so the only thing you notice is
that a partial upgrade (`bun update @flux-ui/ai` on its own) now reports a
mismatch rather than breaking overlays at runtime. Upgrade the `@flux-ui`
packages together.

`@basmilius/common` and `@basmilius/utils` are no longer bundled into the
packages: they are peer dependencies now, resolved from your `node_modules` like
`vue` is. That is what makes the bundles smaller, and it means their own
requirements become yours:

- **`luxon`** is required by `@basmilius/utils`. `@flux-ui/components` and
  `@flux-ui/internals` declare it as a peer, which covers the other packages.
- **`pinia` and `vue-router`** are optional peers of `@basmilius/common`, but its
  bundle imports from both at the top level, so a bundler has to be able to
  resolve them. Install them as dev dependencies if your project does not already
  have them:

  ```shell
  bun add -d pinia vue-router
  ```

  Nothing in Flux uses a store or a router; this is only about the module graph
  resolving.

## What's new

The breaking part above is the smaller half of this release. The rest is additions, and all of them are opt-in.

- **[Flux AI](../../ai/)**, a new package. Streaming markdown that stays valid mid-token, a composer that survives an IME, tool calls, reasoning and citations. It is separate on purpose: streaming markdown pulls in a parser, and a consumer who will never build a chat should not pay for it.
- **Around twenty components**, among them [Activity feed](../../components/activity-feed/), [Masonry](../../components/layout/masonry), [Repeater](../../components/form/repeater), [Speed dial](../../components/speed-dial), [Swipe actions](../../components/swipe-actions), and the mobile pair [Sheet](../../components/sheet) and [Back to top](../../components/back-to-top).
- **Kanban swimlanes**, through [`FluxKanbanSwimlane`](../../components/kanban/swimlane).
- **Resizable table columns**, through `is-resizable` and the `resize` event on [Table header](../../components/table/header). The handle is a focusable separator, so a column resizes without a mouse too.
- **A loading state on the statistics panes**, through `is-loading`. The chart keeps its place and the data it already has while it reloads. See [Chart pane](../../statistics/components/chart-pane).
- **Typed custom icons**, through the `FluxCustomIcons` interface. Augment it with the names of the icons you register yourself and `FluxIconName` accepts them without a cast. See [Custom icons](../introduction/font-awesome#custom-icons).
- **Three transitions**: [Sheet](../../components/transitions/sheet), [Scale](../../components/transitions/scale) and [Stagger](../../components/transitions/stagger).
- **Gesture and motion composables**: `usePointerDrag`, `useWheelDrag` and `useSpring`, which are what the sheet and the swipe actions run on. They live in [`@basmilius/common`](https://github.com/basmilius/packages) rather than in `@flux-ui/internals`, because nothing about them is specific to a component library. Behind the translations sits [`createTranslate`](../../internals/composables/createTranslate), which does stay here.
