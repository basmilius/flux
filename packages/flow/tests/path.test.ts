import { expect, test } from 'bun:test';
import { markerPath } from '../src/util/path';

type Point = readonly [number, number];

const ORIGIN = {x: 0, y: 0};

function pointsOf(path: string): Point[] {
    const numbers = (path.match(/-?\d+(\.\d+)?(e-?\d+)?/g) ?? []).map(Number);
    const points: Point[] = [];

    for (let index = 0; index < numbers.length; index += 2) {
        points.push([numbers[index], numbers[index + 1]]);
    }

    return points;
}

function sorted(points: Point[]): Point[] {
    return points.map(([x, y]): Point => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

test('lays a marker on a diagonal connector out across the line', () => {
    const [tip, left, right] = pointsOf(markerPath('arrow', ORIGIN, [Math.SQRT1_2, Math.SQRT1_2]));
    const area = (left[0] - tip[0]) * (right[1] - tip[1]) - (left[1] - tip[1]) * (right[0] - tip[0]);

    expect(Math.abs(area)).toBeGreaterThan(1);
    expect(Math.hypot(left[0] - right[0], left[1] - right[1])).toBeCloseTo(10);
});

test('keeps markers on axis-parallel connectors where they were', () => {
    expect(sorted(pointsOf(markerPath('arrow', ORIGIN, [1, 0])))).toEqual([[0, 0], [10, -5], [10, 5]]);
    expect(sorted(pointsOf(markerPath('arrow', ORIGIN, [-1, 0])))).toEqual([[-10, -5], [-10, 5], [0, 0]]);
    expect(sorted(pointsOf(markerPath('arrow', ORIGIN, [0, 1])))).toEqual([[-5, 10], [0, 0], [5, 10]]);
    expect(sorted(pointsOf(markerPath('arrow', ORIGIN, [0, -1])))).toEqual([[-5, -10], [0, 0], [5, -10]]);
    expect(sorted(pointsOf(markerPath('bar', ORIGIN, [0, 1])))).toEqual([[-6, 0], [6, 0]]);
    expect(sorted(pointsOf(markerPath('bar', ORIGIN, [1, 0])))).toEqual([[0, -6], [0, 6]]);
});
