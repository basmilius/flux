import type { FluxFlowBounds, FluxFlowLabelPlacement, FluxFlowMarker, FluxFlowPosition, FluxFlowSide } from '~flux/flow/data';
import { isVerticalSide } from './geometry';

export type FluxFlowPath = {
    readonly path: string;
    readonly labelX: number;
    readonly labelY: number;

    // Both unit vectors point away from their own endpoint.
    readonly fromDirection: readonly [number, number];
    readonly toDirection: readonly [number, number];
};

export function sideNormal(side: FluxFlowSide): readonly [number, number] {
    switch (side) {
        case 'top':
            return [0, -1];
        case 'bottom':
            return [0, 1];
        case 'left':
            return [-1, 0];
        case 'right':
            return [1, 0];
    }
}

export function offsetPoint(point: FluxFlowPosition, side: FluxFlowSide, offset: number): FluxFlowPosition {
    const [nx, ny] = sideNormal(side);

    return {x: point.x + nx * offset, y: point.y + ny * offset};
}

// These are plain paths. An SVG marker needs its own definition per edge to follow the color of the connector.
export function markerPath(marker: FluxFlowMarker, point: FluxFlowPosition, direction: readonly [number, number]): string {
    const [nx, ny] = direction;
    const [px, py] = [-ny, nx];

    const along = (distance: number): FluxFlowPosition => ({x: point.x + nx * distance, y: point.y + ny * distance});
    const across = (from: FluxFlowPosition, distance: number): FluxFlowPosition => ({x: from.x + px * distance, y: from.y + py * distance});

    switch (marker) {
        case 'chevron': {
            const back = along(6);

            return `M ${across(back, 6).x} ${across(back, 6).y} L ${point.x} ${point.y} L ${across(back, -6).x} ${across(back, -6).y}`;
        }

        case 'arrow': {
            const back = along(10);

            return `M ${point.x} ${point.y} L ${across(back, 5).x} ${across(back, 5).y} L ${across(back, -5).x} ${across(back, -5).y} Z`;
        }

        case 'bar':
            return `M ${across(point, 6).x} ${across(point, 6).y} L ${across(point, -6).x} ${across(point, -6).y}`;

        case 'diamond': {
            const near = along(6);
            const far = along(-6);

            return `M ${near.x} ${near.y} L ${across(point, 6).x} ${across(point, 6).y} L ${far.x} ${far.y} L ${across(point, -6).x} ${across(point, -6).y} Z`;
        }

        case 'square': {
            const near = along(5);
            const far = along(-5);

            return `M ${across(near, 5).x} ${across(near, 5).y} L ${across(near, -5).x} ${across(near, -5).y} L ${across(far, -5).x} ${across(far, -5).y} L ${across(far, 5).x} ${across(far, 5).y} Z`;
        }

        case 'dot': {
            const near = along(5);
            const far = along(-5);

            return `M ${near.x} ${near.y} A 5 5 0 1 0 ${far.x} ${far.y} A 5 5 0 1 0 ${near.x} ${near.y} Z`;
        }

        case 'none':
            return '';
    }
}

export function labelPoint(points: readonly FluxFlowPosition[], placement: FluxFlowLabelPlacement, stub: number): FluxFlowPosition {
    if (placement === 'center') {
        return pointAtHalfLength(points);
    }

    const first = points[0];
    const straight = points.every(point => Math.abs(point.x - first.x) < 0.5)
        || points.every(point => Math.abs(point.y - first.y) < 0.5);

    if (straight) {
        return pointAtHalfLength(points);
    }

    const legs = points.map((_, index) => index).slice(1);
    const order = placement === 'first-leg' ? legs : legs.reverse();

    for (const index of order) {
        const from = points[index - 1];
        const to = points[index];

        if (Math.hypot(to.x - from.x, to.y - from.y) > stub) {
            return {x: (from.x + to.x) / 2, y: (from.y + to.y) / 2};
        }
    }

    return pointAtHalfLength(points);
}

export function unitVector(from: FluxFlowPosition, to: FluxFlowPosition): readonly [number, number] {
    const length = Math.hypot(to.x - from.x, to.y - from.y);

    return length === 0 ? [0, 0] : [(to.x - from.x) / length, (to.y - from.y) / length];
}

function pointAtHalfLength(points: readonly FluxFlowPosition[]): FluxFlowPosition {
    const lengths = points.slice(1).map((point, index) => Math.hypot(point.x - points[index].x, point.y - points[index].y));
    const half = lengths.reduce((total, length) => total + length, 0) / 2;

    let traveled = 0;

    for (let i = 0; i < lengths.length; i++) {
        if (traveled + lengths[i] >= half) {
            const ratio = lengths[i] === 0 ? 0 : (half - traveled) / lengths[i];

            return {
                x: points[i].x + (points[i + 1].x - points[i].x) * ratio,
                y: points[i].y + (points[i + 1].y - points[i].y) * ratio
            };
        }

        traveled += lengths[i];
    }

    return points[points.length - 1];
}

function dedupe(points: readonly FluxFlowPosition[]): FluxFlowPosition[] {
    const distinct: FluxFlowPosition[] = [];

    for (const point of points) {
        const last = distinct[distinct.length - 1];

        if (!last || Math.abs(last.x - point.x) > 0.01 || Math.abs(last.y - point.y) > 0.01) {
            distinct.push(point);
        }
    }

    return distinct;
}

export function roundedPath(rawPoints: readonly FluxFlowPosition[], radius: number): string {
    const points = dedupe(rawPoints);

    if (points.length < 2) {
        return '';
    }

    let path = `M ${points[0].x} ${points[0].y}`;

    for (let i = 1; i < points.length - 1; i++) {
        const previous = points[i - 1];
        const current = points[i];
        const next = points[i + 1];

        const inLength = Math.hypot(current.x - previous.x, current.y - previous.y);
        const outLength = Math.hypot(next.x - current.x, next.y - current.y);
        const cornerRadius = Math.min(radius, inLength / 2, outLength / 2);

        const inRatio = inLength === 0 ? 0 : cornerRadius / inLength;
        const outRatio = outLength === 0 ? 0 : cornerRadius / outLength;

        const start = {
            x: current.x - (current.x - previous.x) * inRatio,
            y: current.y - (current.y - previous.y) * inRatio
        };

        const end = {
            x: current.x + (next.x - current.x) * outRatio,
            y: current.y + (next.y - current.y) * outRatio
        };

        path += ` L ${start.x} ${start.y} Q ${current.x} ${current.y} ${end.x} ${end.y}`;
    }

    const last = points[points.length - 1];
    path += ` L ${last.x} ${last.y}`;

    return path;
}

export function getStraightPath(source: FluxFlowPosition, target: FluxFlowPosition, waypoints: readonly FluxFlowPosition[] = [], placement: FluxFlowLabelPlacement = 'center'): FluxFlowPath {
    const points = [source, ...waypoints, target];
    const label = labelPoint(points, placement, 0);

    return {
        path: points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' '),
        labelX: label.x,
        labelY: label.y,
        fromDirection: unitVector(source, points[1]),
        toDirection: unitVector(target, points[points.length - 2])
    };
}

// A Catmull-Rom spline, written as cubic bezier segments.
function getSplinePath(points: readonly FluxFlowPosition[], placement: FluxFlowLabelPlacement): FluxFlowPath {
    let path = `M ${points[0].x} ${points[0].y}`;

    for (let i = 0; i < points.length - 1; i++) {
        const previous = points[i - 1] ?? points[i];
        const current = points[i];
        const next = points[i + 1];
        const after = points[i + 2] ?? next;

        const c1 = {x: current.x + (next.x - previous.x) / 6, y: current.y + (next.y - previous.y) / 6};
        const c2 = {x: next.x - (after.x - current.x) / 6, y: next.y - (after.y - current.y) / 6};

        path += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${next.x} ${next.y}`;
    }

    const label = labelPoint(points, placement, 0);

    return {
        path,
        labelX: label.x,
        labelY: label.y,
        fromDirection: unitVector(points[0], points[1]),
        toDirection: unitVector(points[points.length - 1], points[points.length - 2])
    };
}

export function getBezierPath(source: FluxFlowPosition, sourceSide: FluxFlowSide, target: FluxFlowPosition, targetSide: FluxFlowSide, waypoints: readonly FluxFlowPosition[] = [], placement: FluxFlowLabelPlacement = 'center', curvature: number = 0.25): FluxFlowPath {
    if (waypoints.length > 0) {
        return getSplinePath([source, ...waypoints, target], placement);
    }

    const [snx, sny] = sideNormal(sourceSide);
    const [tnx, tny] = sideNormal(targetSide);
    const distance = Math.hypot(target.x - source.x, target.y - source.y);
    const offset = Math.max(distance * curvature, 30);

    const c1 = {x: source.x + snx * offset, y: source.y + sny * offset};
    const c2 = {x: target.x + tnx * offset, y: target.y + tny * offset};

    return {
        path: `M ${source.x} ${source.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${target.x} ${target.y}`,
        labelX: 0.125 * source.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * target.x,
        labelY: 0.125 * source.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * target.y,
        fromDirection: sideNormal(sourceSide),
        toDirection: sideNormal(targetSide)
    };
}

export const SELF_LOOP_REACH = 45;

export function getSelfLoopPath(source: FluxFlowPosition, sourceSide: FluxFlowSide, target: FluxFlowPosition, targetSide: FluxFlowSide, bounds: FluxFlowBounds, reach: number = SELF_LOOP_REACH, radius: number = 15): FluxFlowPath & { readonly points: readonly FluxFlowPosition[] } {
    const outSource = offsetPoint(source, sourceSide, reach);
    const outTarget = offsetPoint(target, targetSide, reach);
    const points = [source, outSource, ...bridge(outSource, sourceSide, outTarget, targetSide, bounds, reach), outTarget, target];
    const label = pointAtHalfLength(points);

    return {
        path: roundedPath(points, radius),
        labelX: label.x,
        labelY: label.y,
        fromDirection: sideNormal(sourceSide),
        toDirection: sideNormal(targetSide),
        points
    };
}

function bridge(outSource: FluxFlowPosition, sourceSide: FluxFlowSide, outTarget: FluxFlowPosition, targetSide: FluxFlowSide, bounds: FluxFlowBounds, reach: number): FluxFlowPosition[] {
    if (sourceSide === targetSide) {
        return [];
    }

    if (isVerticalSide(sourceSide) === isVerticalSide(targetSide)) {
        if (isVerticalSide(sourceSide)) {
            const x = bounds.minX - reach;

            return [{x, y: outSource.y}, {x, y: outTarget.y}];
        }

        const y = bounds.minY - reach;

        return [{x: outSource.x, y}, {x: outTarget.x, y}];
    }

    return [isVerticalSide(sourceSide)
        ? {x: outTarget.x, y: outSource.y}
        : {x: outSource.x, y: outTarget.y}];
}

export function getStepPath(source: FluxFlowPosition, sourceSide: FluxFlowSide, target: FluxFlowPosition, targetSide: FluxFlowSide, waypoints: readonly FluxFlowPosition[] = [], placement: FluxFlowLabelPlacement = 'center', offset: number = 15): FluxFlowPath {
    return getSmoothStepPath(source, sourceSide, target, targetSide, waypoints, placement, 0, offset);
}

export function getSmoothStepPath(source: FluxFlowPosition, sourceSide: FluxFlowSide, target: FluxFlowPosition, targetSide: FluxFlowSide, waypoints: readonly FluxFlowPosition[] = [], placement: FluxFlowLabelPlacement = 'center', radius: number = 15, offset: number = 15): FluxFlowPath {
    const sourceStub = offsetPoint(source, sourceSide, offset);
    const targetStub = offsetPoint(target, targetSide, offset);

    const points: FluxFlowPosition[] = [source, sourceStub];

    if (waypoints.length > 0) {
        points.push(...waypoints);
    } else if (isVerticalSide(sourceSide) && isVerticalSide(targetSide)) {
        const midY = (sourceStub.y + targetStub.y) / 2;
        points.push({x: sourceStub.x, y: midY}, {x: targetStub.x, y: midY});
    } else if (!isVerticalSide(sourceSide) && !isVerticalSide(targetSide)) {
        const midX = (sourceStub.x + targetStub.x) / 2;
        points.push({x: midX, y: sourceStub.y}, {x: midX, y: targetStub.y});
    } else if (isVerticalSide(sourceSide)) {
        points.push({x: sourceStub.x, y: targetStub.y});
    } else {
        points.push({x: targetStub.x, y: sourceStub.y});
    }

    points.push(targetStub, target);

    const label = labelPoint(points, placement, offset);

    return {
        path: roundedPath(points, radius),
        labelX: label.x,
        labelY: label.y,
        fromDirection: sideNormal(sourceSide),
        toDirection: sideNormal(targetSide)
    };
}
