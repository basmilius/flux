---
outline: deep

emits:
    -   name: select
        description: Triggered when a node is clicked, or activated with Enter or Space.
        type: [ FluxTreeViewOption ]

    -   name: dblclick
        description: Triggered when a node is double-clicked. Also toggles expand/collapse if the node has children.
        type: [ FluxTreeViewOption ]

props:
    -   name: expanded-depth
        description: The number of levels that are visible without interaction. `1` shows the roots only, `2` the roots and their children, `Infinity` expands the whole tree. Nodes expanded or collapsed by the user keep their state until the options change.
        type: number
        optional: true
        default: 1

    -   name: level-colors
        description: An array of colors per depth level, used as a fallback for nodes that have no `color` of their own. Index 0 = root level, index 1 = first child level, etc. Each entry can be a `FluxColor` name (e.g. `primary`, `danger`) or any CSS color string (e.g. `#6366f1`). Levels without an entry keep the neutral marker.
        type: (FluxColor | string)[]
        optional: true

    -   name: options
        description: The tree structure of nodes to display.
        type: FluxTreeViewOption[]

slots:
    -   name: trailing
        description: Content rendered after the label of every node, e.g. a badge or action. Receives the flattened node via the `node` slot prop.

requiredIcons:
    - angle-right
---

# Tree view

A standalone tree view component that renders a hierarchical list of nodes with expand/collapse support. Nodes emit `select` and `dblclick` events so the parent can react to user interaction. The tree is rendered inline (not in a popup) and includes connecting lines. Every node ends its guide line with a marker of the same size: nodes with children render it as the expand toggle holding the chevron, leaf nodes as a plain circle. Markers can be colored per node or per depth level.

::: render
render=../code/components/tree-view/preview.vue
:::

<FrontmatterDocs/>

## Option object

Each entry in the `options` array (and nested `children` arrays) is a `FluxTreeViewOption`:

| Property   | Type                   | Description                                                                                                                         |
|------------|------------------------|-------------------------------------------------------------------------------------------------------------------------------------|
| `id`       | `string \| number`     | Unique identifier for the node. Included in emitted events.                                                                         |
| `label`    | `string`               | Display label for the node.                                                                                                         |
| `icon`     | `FluxIconName`         | Optional icon shown before the label.                                                                                               |
| `color`    | `FluxColor \| string`  | Color of this node's marker, either a `FluxColor` name or any CSS color string. Takes precedence over `level-colors`.               |
| `disabled` | `boolean`              | Dims the node and stops it emitting `select` and `dblclick`. Its marker stays clickable, so a disabled branch can still be expanded. |
| `children` | `FluxTreeViewOption[]` | Nested child nodes. A node with children shows an expand/collapse chevron.                                                          |

## Keyboard navigation

| Key                                 | Action                                                                                     |
|-------------------------------------|--------------------------------------------------------------------------------------------|
| <kbd>Arrow Down</kbd>               | Move highlight to the next visible node.                                                   |
| <kbd>Arrow Up</kbd>                 | Move highlight to the previous visible node.                                               |
| <kbd>Arrow Right</kbd>              | Expand the highlighted node (if collapsed). If already expanded, moves to its first child. |
| <kbd>Arrow Left</kbd>               | Collapse the highlighted node (if expanded). If already collapsed, moves to its parent.    |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Emit `select` for the highlighted node.                                                    |
| Any letter                          | Jump to the first visible node whose label starts with that letter.                        |

## Accessibility

The tree is a single composite widget: the `role="tree"` container is the only tab stop and exposes the highlighted node through `aria-activedescendant`, while each node carries `role="treeitem"` with `aria-level`, `aria-selected` and (when it has children) `aria-expanded`. Parent → child grouping is conveyed with `aria-owns` rather than nested `role="group"` wrappers, so the flat DOM stays valid for assistive tech. Set a descriptive `aria-label` to name the tree.

The highlight is tracked by node identity: when the visible set changes (for example a node above the highlight collapses), the highlight stays on the same node instead of jumping to whatever now occupies that position.

## Examples

::: example Basic || A tree view with per-level colors.
example=../code/components/tree-view/basic.vue
:::

::: example Expanded depth || With `expanded-depth`, the tree opens with more than just its roots visible. `2` shows the roots and their children.
example=../code/components/tree-view/expanded-depth.vue
:::

::: example Events || Responding to select and double-click events.
example=../code/components/tree-view/events.vue
:::

::: example Trailing || Rendering a badge after each node label with the `trailing` slot.
example=../code/components/tree-view/trailing.vue
:::

## Used components

- [Icon](./icon)
