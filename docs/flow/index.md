# Flux Flow

Flux Flow is a collection of declarative building blocks for displaying node based flows: automations, pipelines, decision trees and agent workflows. You compose a flow from plain Vue markup, positioning cards on a canvas and wiring them together with connectors.

The toolkit is display oriented. A full editor (dragging nodes, drawing connections) is intentionally out of scope, but the components are shaped so an editor can be layered on top later.

::: render
render=../code/flow/components/flow/preview.vue
:::

## Highlights

- **Declarative.** Write nodes and connectors as Vue markup; connectors reference nodes by id, so cards stay free of wiring props.
- **Opinionated cards.** A base `FluxFlowCard` plus `Trigger`, `Condition` and `Action` variants give you a Flux styled node surface in a single line, always headed by its type icon.
- **Small nodes too.** A `FluxFlowPill` heads a flow with a single named trigger, a `FluxFlowTerminal` opens and closes it, a `FluxFlowStep` marks the steps running down its trunk, a `FluxFlowJunction` knots lines together and a `FluxFlowNote` annotates the canvas.
- **Named branches.** A `FluxFlowPort` marks a point inside a card, so the branches of a condition leave it at the outcome they belong to, and a `FluxFlowGate` shows whether they meet on `and`, `or` or `xor`.
- **Automatic layout.** A `FluxFlowChain` places a run of steps and wires it up, a `FluxFlowGraph` does the same for a flow that forks and merges, `layoutFlow` turns a branching graph into coordinates, and a `FluxFlowGroup` or a `FluxFlowLane` frames the part of the canvas that belongs together.
- **Runnable.** Connectors accept a `progress-color` and `progress-value`, so you can visualize a flow while it runs.
- **Read-only viewport.** With `is-interactive` you drag to pan and `ctrl`/`cmd` + scroll to zoom. The canvas opens at 100% zoom, at the top of the flow.
- **Controls that stay put.** A `FluxFlowPanel` pins anything to a corner of the viewport, `FluxFlowControls` puts the zoom and fullscreen buttons there, and a `FluxFlowMinimap` maps the whole flow with the viewport drawn on it.

Head straight for [Examples](./examples) to see complete flows, or start with [Flow](./components/flow) for the canvas itself.
