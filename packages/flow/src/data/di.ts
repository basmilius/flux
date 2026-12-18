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

export type FluxFlowPanelPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

/**
 * Where along a side a connector attaches. `start` and `end` are left and right
 * on a horizontal side, and top and bottom on a vertical side.
 */
export type FluxFlowAlign = 'start' | 'center' | 'end';

export type FluxFlowConnectionType = 'bezier' | 'smoothstep' | 'step' | 'straight';

/**
 * Where the label of a bent connector sits. `center` puts it halfway along the
 * route. `first-leg` puts it on the middle of the leg that leaves the source,
 * and `last-leg` on the middle of the leg that enters the target. Use a leg to
 * keep the labels of two branches from the same node apart.
 */
export type FluxFlowLabelPlacement = 'center' | 'first-leg' | 'last-leg';

export type FluxFlowPortRegistration = {
    readonly id: string;
    readonly element: Readonly<Ref<HTMLElement | null>>;
    readonly side?: FluxFlowSide;
};

/**
 * A named point on a node. `offset` is the center of the port relative to the
 * top-left of the node, in layout pixels. `side` is the edge a connector lands
 * on. Without a `side`, the connector uses the edge closest to the port.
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
     * The center of the `[data-flow-anchor]` element in the node, relative to
     * the top-left of the node, or `null` without such an element. A `start`
     * connector lands on it.
     */
    readonly anchor: Readonly<Ref<FluxFlowPosition | null>>;

    /** The measured `FluxFlowPort` elements inside the node, keyed by their id. */
    readonly ports: Readonly<Ref<ReadonlyMap<string, FluxFlowPortRecord>>>;
};

export type FluxFlowNodeContext = {
    registerPort(port: FluxFlowPortRegistration): void;
    unregisterPort(id: string): void;
};

export type FluxFlowMarker = 'arrow' | 'bar' | 'chevron' | 'diamond' | 'dot' | 'square' | 'none';

/**
 * How a marker is painted. `outline` shapes have a colored border and the
 * surface color inside. `solid` shapes are filled. `stroke` shapes are open
 * lines.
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

    /** In world coordinates. These count towards the bounds of the flow, so it does not clip a wide route. */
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
    readonly isColored: boolean;
    readonly label?: string;
    readonly icon?: FluxIconName;
};

export type FluxFlowEdgeRecord = {
    readonly id: number;
    readonly spec: Readonly<Ref<FluxFlowEdgeSpec | null>>;
};

export type FluxFlowBoxRecord = {
    readonly id: number;
    readonly bounds: Readonly<Ref<FluxFlowBounds | null>>;
};

/**
 * The public controller of a flow. `useFlowInjection()` returns it, and
 * `FluxFlow` exposes it as `controller`.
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

/** Internal to the package. A consumer gets a `FluxFlowController`. */
export type FluxFlowContext = {
    readonly viewport: Ref<FluxFlowViewport>;
    readonly axis: Readonly<Ref<FluxFlowDirection | undefined>>;
    readonly isStatic: Readonly<Ref<boolean>>;
    readonly minZoom: Readonly<Ref<number>>;
    readonly maxZoom: Readonly<Ref<number>>;
    readonly isTracking: Readonly<Ref<boolean>>;
    readonly nodes: ShallowReactive<Map<string, FluxFlowNodeRecord>>;
    readonly edges: ShallowReactive<Map<number, FluxFlowEdgeRecord>>;
    readonly boxes: ShallowReactive<Map<number, FluxFlowBoxRecord>>;
    readonly bounds: Readonly<Ref<FluxFlowBounds | null>>;

    /** The bounds of the nodes alone. A lane measures against this, because `bounds` includes the lanes. */
    readonly nodeBounds: Readonly<Ref<FluxFlowBounds | null>>;

    readonly clipElement: Readonly<Ref<HTMLElement | null>>;

    /** Teleport target behind the nodes, for `FluxFlowGroup` and `FluxFlowLane`. */
    readonly backdropElement: Readonly<Ref<HTMLElement | null>>;

    /** Teleport target above the connectors, for the title of a `FluxFlowGroup`. */
    readonly foregroundElement: Readonly<Ref<HTMLElement | null>>;

    /** Teleport target outside the world, for a `FluxFlowPanel`. It does not pan or zoom. */
    readonly overlayElement: Readonly<Ref<HTMLElement | null>>;

    registerNode(record: FluxFlowNodeRecord): void;
    unregisterNode(record: FluxFlowNodeRecord): void;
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

    /** Returns the delta it applied, which is zero on an axis where the flow is already at its edge. */
    panBounded(dx: number, dy: number): FluxFlowPosition;

    zoomAt(clientX: number, clientY: number, factor: number): void;
    zoomIn(): void;
    zoomOut(): void;
    zoomTo(zoom: number): void;
    resetZoom(): void;
    fitView(padding?: number): void;
    centerView(zoom: number): void;
    setViewport(viewport: FluxFlowViewport): void;
};

export type FluxFlowDirection = 'horizontal' | 'vertical';

export type FluxFlowPlacementLink = {
    readonly id: Readonly<Ref<string>>;
    readonly size: Readonly<Ref<FluxFlowSize>>;
    readonly anchor: Readonly<Ref<FluxFlowPosition | null>>;
};

export type FluxFlowPlacementContext = {
    positionOf(id: string): FluxFlowPosition | null;
    registerLink(link: FluxFlowPlacementLink): void;
    unregisterLink(link: FluxFlowPlacementLink): void;
};

/**
 * Whether the connectors draw over or under the nodes. The default is `under`.
 * An ancestor can change that for the flows inside it by providing
 * `FluxFlowEdgeLayerInjectionKey`.
 */
export type FluxFlowEdgeLayer = 'over' | 'under';

export const FluxFlowInjectionKey: InjectionKey<FluxFlowContext> = Symbol('flux.flow');
export const FluxFlowEdgeLayerInjectionKey: InjectionKey<Readonly<Ref<FluxFlowEdgeLayer>>> = Symbol('flux.flow.edge-layer');
export const FluxFlowNodeInjectionKey: InjectionKey<FluxFlowNodeContext> = Symbol('flux.flow.node');
export const FluxFlowPlacementInjectionKey: InjectionKey<FluxFlowPlacementContext> = Symbol('flux.flow.placement');
