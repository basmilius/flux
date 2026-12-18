import type { FluxIconName } from '@flux-ui/types';
import type { InjectionKey, Ref, ShallowReactive } from 'vue';

export type FluxFlowPosition = {
    readonly x: number;
    readonly y: number;
};

export type FluxFlowSize = {
    readonly width: number;
    readonly height: number;
};

export type FluxFlowViewport = {
    readonly x: number;
    readonly y: number;
    readonly zoom: number;
};

export type FluxFlowBounds = {
    readonly minX: number;
    readonly minY: number;
    readonly maxX: number;
    readonly maxY: number;
};

export type FluxFlowSide = 'top' | 'right' | 'bottom' | 'left';

/**
 * The corner of the viewport a `FluxFlowPanel` hangs in.
 */
export type FluxFlowPanelPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

/**
 * Where along a side a connector attaches. `start` and `end` are meant in
 * reading direction: left and right on a horizontal side, top and bottom on a
 * vertical one.
 */
export type FluxFlowAlign = 'start' | 'center' | 'end';

export type FluxFlowConnectionType = 'bezier' | 'smoothstep' | 'step' | 'straight';

/**
 * Where the label of a bent connector rides. `center` puts it halfway along the
 * run, `first-leg` and `last-leg` put it on the middle of the leg leaving the
 * source or entering the target, which is how two branches out of the same node
 * keep their labels apart instead of stacking them on the leg they share.
 */
export type FluxFlowLabelPlacement = 'center' | 'first-leg' | 'last-leg';

/**
 * A `FluxFlowPort` signing itself up with the node that contains it. The node
 * measures the element and republishes it as a `FluxFlowPortRecord`.
 */
export type FluxFlowPortRegistration = {
    readonly id: string;
    readonly element: Readonly<Ref<HTMLElement | null>>;
    readonly side?: FluxFlowSide;
};

/**
 * A named point on a node. `offset` is the center of the port relative to the
 * node's top-left, in the node's own layout pixels; it fixes where along a side
 * a connector lands. `side` names the edge it lands on, or is left out to take
 * the edge the port sits closest to.
 */
export type FluxFlowPortRecord = {
    readonly id: string;
    readonly offset: FluxFlowPosition;
    readonly side?: FluxFlowSide;
};

export type FluxFlowNodeRecord = {
    readonly id: string;
    readonly position: Readonly<Ref<FluxFlowPosition>>;
    readonly size: Readonly<Ref<FluxFlowSize>>;
    readonly element: Readonly<Ref<HTMLElement | null>>;
    /**
     * The center of the node's `[data-flow-anchor]` element, relative to its own
     * top-left, or `null` when it has none. A `start` connector lands on it, so
     * a card and a pill each anchor on their own icon rather than on a shared
     * guess at where an icon sits.
     */
    readonly anchor: Readonly<Ref<FluxFlowPosition | null>>;
    /**
     * The measured `FluxFlowPort` elements inside the node, keyed by their id.
     */
    readonly ports: Readonly<Ref<ReadonlyMap<string, FluxFlowPortRecord>>>;
};

export type FluxFlowNodeContext = {
    registerPort(port: FluxFlowPortRegistration): void;
    unregisterPort(id: string): void;
};

export type FluxFlowMarker = 'arrow' | 'bar' | 'chevron' | 'diamond' | 'dot' | 'square' | 'none';

/**
 * How a marker is painted. `outline` shapes read as ports: a hole in the
 * surface with a colored rim. `solid` shapes are filled arrow heads. `stroke`
 * shapes are open lines that continue the connector.
 */
export type FluxFlowMarkerFill = 'outline' | 'solid' | 'stroke';

export type FluxFlowEdgeSpec = {
    readonly path: string;
    readonly labelX: number;
    readonly labelY: number;
    readonly fromX: number;
    readonly fromY: number;
    readonly toX: number;
    readonly toY: number;
    /**
     * The points the connector is routed through, in world coordinates. The
     * canvas sizes itself on these too, so a connector that swings wide of
     * every node is not clipped away.
     */
    readonly waypoints: readonly FluxFlowPosition[];
    readonly styleVars: Record<string, string>;
    readonly isAnimated: boolean;
    readonly isDashed: boolean;
    readonly isDotted: boolean;
    readonly fromMarkerPath: string;
    readonly fromMarkerFill: FluxFlowMarkerFill;
    readonly toMarkerPath: string;
    readonly toMarkerFill: FluxFlowMarkerFill;
    readonly fromActive: boolean;
    readonly toActive: boolean;
    readonly hasProgress: boolean;
    /**
     * Whether the connector carries a color of its own. A colored line draws
     * above the plain gray ones, so a highlighted path is never buried under the
     * default connectors it crosses.
     */
    readonly isColored: boolean;
    readonly label?: string;
    readonly icon?: FluxIconName;
};

export type FluxFlowEdgeRecord = {
    readonly id: number;
    readonly spec: Readonly<Ref<FluxFlowEdgeSpec | null>>;
};

/**
 * A rectangle drawn behind the nodes, such as a `FluxFlowGroup` frame or a
 * `FluxFlowLane` band. It only contributes to the world it is drawn in: the
 * canvas sizes itself on it, but nothing anchors to it.
 */
export type FluxFlowBoxRecord = {
    readonly id: number;
    readonly bounds: Readonly<Ref<FluxFlowBounds | null>>;
};

/**
 * The part of a flow a consumer may steer: the live viewport, what the flow
 * measured and the methods that move the viewport. `useFlowInjection()` and the
 * `controller` a `FluxFlow` exposes both return this.
 */
export type FluxFlowController = {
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

/**
 * Everything the components of a flow share through `FluxFlowInjectionKey`,
 * the registries included. Internal: a consumer gets a `FluxFlowController`.
 */
export type FluxFlowContext = {
    readonly viewport: Ref<FluxFlowViewport>;
    /**
     * The axis connectors leave and enter their nodes on, or `undefined` to let
     * each connector pick the shorter of the two.
     */
    readonly axis: Readonly<Ref<FluxFlowDirection | undefined>>;
    readonly isStatic: Readonly<Ref<boolean>>;
    readonly minZoom: Readonly<Ref<number>>;
    readonly maxZoom: Readonly<Ref<number>>;
    /**
     * Whether the viewport is being driven live, by a pan, a trackpad gesture or
     * a drag on the minimap. The canvas then follows the pointer instead of
     * easing after it.
     */
    readonly isTracking: Readonly<Ref<boolean>>;
    readonly nodes: ShallowReactive<Map<string, FluxFlowNodeRecord>>;
    readonly edges: ShallowReactive<Map<number, FluxFlowEdgeRecord>>;
    readonly boxes: ShallowReactive<Map<number, FluxFlowBoxRecord>>;
    readonly bounds: Readonly<Ref<FluxFlowBounds | null>>;
    /**
     * The box around the nodes alone. A backdrop that spans the flow, such as a
     * lane, measures itself against this rather than against `bounds`, which
     * counts the backdrops themselves.
     */
    readonly nodeBounds: Readonly<Ref<FluxFlowBounds | null>>;
    readonly clipElement: Readonly<Ref<HTMLElement | null>>;
    /**
     * The layer behind the nodes. A `FluxFlowGroup` and a `FluxFlowLane`
     * teleport their rectangle into it, so a backdrop written between the nodes
     * still renders underneath every one of them.
     */
    readonly backdropElement: Readonly<Ref<HTMLElement | null>>;
    /**
     * The layer above the connectors, inside the world. A `FluxFlowGroup`
     * teleports its title into it, so a connector drawn through the group never
     * paints over the label.
     */
    readonly foregroundElement: Readonly<Ref<HTMLElement | null>>;
    /**
     * The layer above the world. A `FluxFlowPanel` teleports itself into it, so
     * what it holds stays pinned to the viewport instead of panning and zooming
     * along with the nodes.
     */
    readonly overlayElement: Readonly<Ref<HTMLElement | null>>;
    registerNode(record: FluxFlowNodeRecord): void;
    unregisterNode(id: string): void;
    getNode(id: string): FluxFlowNodeRecord | undefined;
    registerEdge(record: FluxFlowEdgeRecord): void;
    unregisterEdge(id: number): void;
    registerBox(record: FluxFlowBoxRecord): void;
    unregisterBox(id: number): void;
    setClipElement(element: HTMLElement | null): void;
    setBackdropElement(element: HTMLElement | null): void;
    setForegroundElement(element: HTMLElement | null): void;
    setOverlayElement(element: HTMLElement | null): void;
    setTracking(value: boolean): void;
    screenToFlow(clientX: number, clientY: number): FluxFlowPosition;
    flowToScreen(x: number, y: number): FluxFlowPosition;
    panBy(dx: number, dy: number): void;
    /**
     * Pans within the bounds of the world and returns the delta it actually
     * applied, which is zero on an axis that has nowhere left to go. A trackpad
     * gesture pans through this, so it can hand the scroll back to the page once
     * the flow sits against its own edge.
     */
    panBounded(dx: number, dy: number): FluxFlowPosition;
    zoomAt(clientX: number, clientY: number, factor: number): void;
    zoomIn(): void;
    zoomOut(): void;
    /**
     * Zooms to an absolute level about the middle of the viewport, so what is
     * being looked at stays where it is instead of the world jumping back to
     * its own center.
     */
    zoomTo(zoom: number): void;
    resetZoom(): void;
    fitView(padding?: number): void;
    centerView(zoom: number): void;
    setViewport(viewport: FluxFlowViewport): void;
};

export type FluxFlowDirection = 'horizontal' | 'vertical';

/**
 * A node inside something that places it, such as a `FluxFlowChain` or a
 * `FluxFlowGraph`. It publishes its own measured size, and the placer hands back
 * the position it lays out for it.
 */
export type FluxFlowPlacementLink = {
    readonly id: Readonly<Ref<string>>;
    readonly size: Readonly<Ref<FluxFlowSize>>;
    /**
     * The node's own anchor, so a placer can line one node's icon up with
     * another's rather than guess at where a connector will attach.
     */
    readonly anchor: Readonly<Ref<FluxFlowPosition | null>>;
};

export type FluxFlowPlacementContext = {
    /**
     * The position laid out for one of the links, or `null` while the link is
     * unknown.
     */
    positionOf(id: string): FluxFlowPosition | null;
    registerLink(link: FluxFlowPlacementLink): void;
    unregisterLink(link: FluxFlowPlacementLink): void;
};

/**
 * Whether the drawn connectors sit over or under the cards. They draw under by
 * default, so a line that still crosses a card tucks behind it. An enclosing
 * element can flip that for the flows inside it by providing this key; the docs
 * playground uses it to compare, and it is the only supported override.
 */
export type FluxFlowEdgeLayer = 'over' | 'under';

export const FluxFlowInjectionKey: InjectionKey<FluxFlowContext> = Symbol('flux.flow');
export const FluxFlowEdgeLayerInjectionKey: InjectionKey<Readonly<Ref<FluxFlowEdgeLayer>>> = Symbol('flux.flow.edge-layer');
export const FluxFlowNodeInjectionKey: InjectionKey<FluxFlowNodeContext> = Symbol('flux.flow.node');
export const FluxFlowPlacementInjectionKey: InjectionKey<FluxFlowPlacementContext> = Symbol('flux.flow.placement');
