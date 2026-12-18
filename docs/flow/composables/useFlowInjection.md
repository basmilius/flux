# useFlowInjection

Reads the controller of the surrounding [Flow](../components/flow): the reactive viewport, the measured nodes and the imperative viewport methods. Use it to build controls of your own, such as a zoom readout, a jump-to-node list or a button that frames one branch.

::: warning
The composable throws when it is called outside a `FluxFlow`.
:::

## Usage

```ts
import { useFlowInjection } from '@flux-ui/flow';

const flow = useFlowInjection();

flow.fitView();
flow.zoomTo(1.5);
```

The viewport is reactive, so a readout of your own follows the canvas:

```ts
const zoomLabel = computed(() => `${Math.round(flow.viewport.value.zoom * 100)}%`);
```

`nodes` is a read-only map of everything the flow measured, keyed by node id, so a control can frame or count nodes without owning the list itself:

```ts
const node = flow.getNode('verify');

// node?.position.value  where it sits in world coordinates
// node?.size.value      how large it turned out to be
```

::: tip
A `FluxFlow` also exposes the same methods on its own instance, so a parent that holds a template ref to the flow does not need this composable.
:::

## Type declarations

```ts
type FluxFlowController = {
    readonly viewport: Readonly<Ref<FluxFlowViewport>>;
    readonly bounds: Readonly<Ref<FluxFlowBounds | null>>;
    readonly minZoom: Readonly<Ref<number>>;
    readonly maxZoom: Readonly<Ref<number>>;
    readonly nodes: ReadonlyMap<string, FluxFlowNodeRecord>;
    getNode(id: string): FluxFlowNodeRecord | undefined;
    screenToFlow(clientX: number, clientY: number): FluxFlowPosition;
    flowToScreen(x: number, y: number): FluxFlowPosition;
    zoomIn(): void;
    zoomOut(): void;
    zoomTo(zoom: number): void;
    resetZoom(): void;
    fitView(padding?: number): void;
    centerView(zoom: number): void;
    setViewport(viewport: FluxFlowViewport): void;
};

declare function useFlowInjection(): FluxFlowController;
```

The registries the flow's own components sign up with stay internal: a controller reads the flow and moves its viewport, it does not add nodes or connectors to it.
