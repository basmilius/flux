/**
 * Checks the color contract against the built CSS, once per scheme.
 * Build both packages first. Without that, it measures the previous values and gives no warning.
 *
 *   bun run --cwd packages/components build
 *   bun run --cwd packages/statistics build
 *   bun scripts/check-contrast.ts
 */

// @ts-ignore
import { readFileSync } from 'node:fs';

const CSS_PATHS = ['packages/components/dist/index.css', 'packages/statistics/dist/index.css'] as const;

const COLORED = ['primary', 'danger', 'info', 'success', 'warning'] as const;
const INTENTS = [...COLORED, 'gray'] as const;
const ELEVATIONS = ['--surface-canvas', '--background', '--surface-sunken', '--surface', '--surface-raised'] as const;
const SCHEMES = ['light', 'dark'] as const;

type Scheme = (typeof SCHEMES)[number];
type Rgba = readonly [number, number, number, number];

function readTokens(css: string, path: string): Map<string, string> {
    const start = css.indexOf(':root {');

    if (start === -1) {
        throw new Error(`no :root block in ${path}`);
    }

    const open = css.indexOf('{', start);
    const tokens = new Map<string, string>();
    let depth = 0;
    let end = -1;

    for (let index = open; index < css.length; index++) {
        if (css[index] === '{') {
            depth++;
        } else if (css[index] === '}' && --depth === 0) {
            end = index;
            break;
        }
    }

    if (end === -1) {
        throw new Error(`unterminated :root block in ${path}`);
    }

    for (const line of css.slice(open + 1, end).split('\n')) {
        const trimmed = line.trim().replace(/;$/, '');

        if (!trimmed.startsWith('--')) {
            continue;
        }

        const colon = trimmed.indexOf(':');
        const name = trimmed.slice(0, colon).trim();

        // CSS uses the last declaration of a token and gives no warning.
        if (tokens.has(name)) {
            throw new Error(`${name} is declared twice in the :root block`);
        }

        tokens.set(name, trimmed.slice(colon + 1).trim());
    }

    return tokens;
}

function readAllTokens(): Map<string, string> {
    const tokens = new Map<string, string>();

    for (const path of CSS_PATHS) {
        for (const [name, value] of readTokens(readFileSync(path, 'utf8'), path)) {
            if (tokens.has(name)) {
                throw new Error(`${name} is declared in more than one bundle, last in ${path}`);
            }

            tokens.set(name, value);
        }
    }

    return tokens;
}

function splitArguments(input: string): string[] {
    const parts: string[] = [];
    let depth = 0;
    let current = '';

    for (const char of input) {
        if (char === '(') {
            depth++;
        } else if (char === ')') {
            depth--;
        }

        if (char === ',' && depth === 0) {
            parts.push(current.trim());
            current = '';
            continue;
        }

        current += char;
    }

    parts.push(current.trim());

    return parts;
}

function findCall(value: string, name: string): {args: string; start: number; end: number} | null {
    const needle = `${name}(`;
    const start = value.indexOf(needle);

    if (start === -1) {
        return null;
    }

    let depth = 0;

    for (let index = start + needle.length - 1; index < value.length; index++) {
        if (value[index] === '(') {
            depth++;
        } else if (value[index] === ')') {
            depth--;

            if (depth === 0) {
                return {
                    args: value.slice(start + needle.length, index),
                    start,
                    end: index + 1
                };
            }
        }
    }

    throw new Error(`unbalanced ${name}() in "${value}"`);
}

function resolve(value: string, scheme: Scheme, tokens: Map<string, string>, seen: string[] = []): string {
    let result = value;

    for (let guard = 0; guard < 32; guard++) {
        const themed = findCall(result, 'light-dark');

        if (themed !== null) {
            const branches = splitArguments(themed.args);
            result = result.slice(0, themed.start) + branches[scheme === 'light' ? 0 : 1] + result.slice(themed.end);
            continue;
        }

        const reference = findCall(result, 'var');

        if (reference === null) {
            return result.trim();
        }

        const [name, fallback] = splitArguments(reference.args);

        if (seen.includes(name)) {
            throw new Error(`circular token reference: ${[...seen, name].join(' -> ')}`);
        }

        const referenced = tokens.get(name) ?? fallback;

        if (referenced === undefined) {
            throw new Error(`unknown token ${name}`);
        }

        result = result.slice(0, reference.start) + resolve(referenced, scheme, tokens, [...seen, name]) + result.slice(reference.end);
    }

    throw new Error(`could not resolve "${value}"`);
}

/**
 * Throws on a value that `Number` cannot read, such as `99%` or `none`.
 * Every comparison with NaN is false, so such a value would pass every check.
 */
function readNumber(input: string, label: string): number {
    const value = input.trim() === '' ? Number.NaN : Number(input);

    if (Number.isNaN(value)) {
        throw new Error(`unsupported ${label} "${input}"`);
    }

    return value;
}

function parseColor(input: string): Rgba {
    const value = input.trim();

    if (value === 'transparent') {
        return [0, 0, 0, 0];
    }

    if (value.startsWith('#')) {
        const hex = value.slice(1);

        if (!/^(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(hex)) {
            throw new Error(`unsupported color "${input}"`);
        }

        const size = hex.length <= 4 ? 1 : 2;
        const channel = (index: number) => {
            const part = hex.slice(index * size, index * size + size);

            return parseInt(size === 1 ? part + part : part, 16) / 255;
        };

        return [decode(channel(0)), decode(channel(1)), decode(channel(2)), hex.length === 4 || hex.length === 8 ? channel(3) : 1];
    }

    const oklch = findCall(value, 'oklch');

    // The call has to be the whole value. Without this check, `color-mix(in srgb, oklch(...) 15%, transparent)`
    // would read as the opaque color in it.
    if (oklch === null || oklch.start !== 0 || oklch.end !== value.length) {
        throw new Error(`unsupported color "${input}"`);
    }

    return oklch.args.trimStart().startsWith('from ') ? parseRelative(oklch.args) : parseAbsolute(oklch.args);
}

function toRgba(lightness: number, chroma: number, hue: number, alphaPart: string | null): Rgba {
    return [...oklchToLinearSrgb(lightness, chroma, hue), alphaPart === null ? 1 : parseAlpha(alphaPart)];
}

function parseAbsolute(args: string): Rgba {
    const [components, alphaPart] = splitAlpha(args);
    const channels = components.trim().split(/\s+/);

    if (channels.length !== 3) {
        throw new Error(`expected three channels in "oklch(${args})"`);
    }

    const [lightness, chroma, hue] = channels.map(channel => readNumber(channel, 'channel'));

    return toRgba(lightness, chroma, hue, alphaPart);
}

/** Parses `oklch(from <color> <l> <c> <h> [/ <a>])`. */
function parseRelative(args: string): Rgba {
    const rest = args.trimStart().slice('from '.length);
    const originEnd = findColorEnd(rest);
    const origin = oklchOf(parseColor(rest.slice(0, originEnd)));
    const [components, alphaPart] = splitAlpha(rest.slice(originEnd));
    const channels = components.trim().split(/\s+(?![^(]*\))/);

    if (channels.length !== 3) {
        throw new Error(`expected three channels in "oklch(${args})"`);
    }

    const [lightness, chroma, hue] = channels.map((channel, index) => evaluateChannel(channel, origin, index));

    return toRgba(lightness, chroma, hue, alphaPart);
}

/** The tokens only use a number, the keyword `l`, `c` or `h`, or `calc(<keyword> * <factor>)`. */
function evaluateChannel(channel: string, origin: readonly [number, number, number], index: number): number {
    const keyword = ['l', 'c', 'h'][index];
    const trimmed = channel.trim();

    if (trimmed === keyword) {
        return origin[index];
    }

    const calc = findCall(trimmed, 'calc');

    if (calc !== null) {
        const [left, right] = calc.args.split('*').map(part => part.trim());

        if (left !== keyword) {
            throw new Error(`unsupported calc channel "${trimmed}"`);
        }

        return origin[index] * readNumber(right, 'factor');
    }

    return readNumber(trimmed, 'channel');
}

function splitAlpha(input: string): [string, string | null] {
    let depth = 0;

    for (let index = input.length - 1; index >= 0; index--) {
        const character = input[index];

        if (character === ')') {
            depth++;
        } else if (character === '(') {
            depth--;
        } else if (character === '/' && depth === 0) {
            return [input.slice(0, index).trim(), input.slice(index + 1).trim()];
        }
    }

    return [input.trim(), null];
}

function findColorEnd(input: string): number {
    const open = input.indexOf('(');

    if (open === -1) {
        return input.indexOf(' ');
    }

    let depth = 0;

    for (let index = open; index < input.length; index++) {
        if (input[index] === '(') {
            depth++;
        } else if (input[index] === ')' && --depth === 0) {
            return index + 1;
        }
    }

    throw new Error(`unbalanced origin color in "${input}"`);
}

function parseAlpha(input: string): number {
    return input.endsWith('%') ? readNumber(input.slice(0, -1), 'alpha') / 100 : readNumber(input, 'alpha');
}

/**
 * Clips per channel, because that is what all three browser engines paint.
 * CSS Color 4 specifies a chroma reduction instead.
 */
function oklchToLinearSrgb(lightness: number, chroma: number, hue: number): [number, number, number] {
    return clipAll(oklchToUnbounded(lightness, chroma, hue));
}

function oklchToUnbounded(lightness: number, chroma: number, hue: number): [number, number, number] {
    const radians = (hue * Math.PI) / 180;
    const labA = chroma * Math.cos(radians);
    const labB = chroma * Math.sin(radians);

    const long = (lightness + 0.3963377774 * labA + 0.2158037573 * labB) ** 3;
    const medium = (lightness - 0.1055613458 * labA - 0.0638541728 * labB) ** 3;
    const short = (lightness - 0.0894841775 * labA - 1.291485548 * labB) ** 3;

    return [
        4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short,
        -1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short,
        -0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short
    ];
}

function clip(value: number): number {
    return Math.min(1, Math.max(0, value));
}

function clipAll([red, green, blue]: [number, number, number]): [number, number, number] {
    return [clip(red), clip(green), clip(blue)];
}

function encode(value: number): number {
    return value <= 0.0031308 ? 12.92 * value : 1.055 * Math.pow(value, 1 / 2.4) - 0.055;
}

function decode(value: number): number {
    return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
}

function oklab([red, green, blue]: Rgba): readonly [number, number, number] {
    const long = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
    const medium = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
    const short = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);

    return [
        0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short,
        1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short,
        0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short
    ];
}

function oklchOf(color: Rgba): readonly [number, number, number] {
    const [lightness, labA, labB] = oklab(color);

    return [lightness, Math.hypot(labA, labB), ((Math.atan2(labB, labA) * 180) / Math.PI + 360) % 360];
}

/** Blends the gamma encoded values, because a browser does that too. */
function over(foreground: Rgba, background: Rgba): Rgba {
    if (background[3] !== 1) {
        throw new Error(`cannot measure against a translucent backdrop (alpha ${background[3]})`);
    }

    const alpha = foreground[3];

    if (alpha === 1) {
        return [foreground[0], foreground[1], foreground[2], 1];
    }

    return [
        decode(encode(foreground[0]) * alpha + encode(background[0]) * (1 - alpha)),
        decode(encode(foreground[1]) * alpha + encode(background[1]) * (1 - alpha)),
        decode(encode(foreground[2]) * alpha + encode(background[2]) * (1 - alpha)),
        1
    ];
}

function luminance([red, green, blue]: Rgba): number {
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function lightness(color: Rgba): number {
    return oklab(color)[0];
}

/** The distance in OKLab, for colors that differ in hue. A luminance ratio does not measure hue. */
function distance(first: Rgba, second: Rgba): number {
    const [firstL, firstA, firstB] = oklab(first);
    const [secondL, secondA, secondB] = oklab(second);

    return Math.hypot(firstL - secondL, firstA - secondA, firstB - secondB);
}

function contrast(foreground: Rgba, background: Rgba): number {
    const composited = luminance(over(foreground, background));
    const base = luminance(background);

    return (Math.max(composited, base) + 0.05) / (Math.min(composited, base) + 0.05);
}

/** Token names from the bottom layer up. The bottom one has to be opaque. */
type Stack = readonly string[];

function loadColors(): (token: string, scheme: Scheme) => Rgba {
    const tokens = readAllTokens();
    const colors = new Map<string, Rgba>();

    return (token: string, scheme: Scheme): Rgba => {
        const key = `${scheme}:${token}`;

        if (!colors.has(key)) {
            colors.set(key, parseColor(resolve(`var(${token})`, scheme, tokens)));
        }

        return colors.get(key)!;
    };
}

function paintStack(colorOf: (token: string, scheme: Scheme) => Rgba, stack: Stack, scheme: Scheme): Rgba {
    const painted = stack.map(token => colorOf(token, scheme)).reduce((ground, layer) => over(layer, ground));

    if (painted[3] !== 1) {
        throw new Error(`${stack.join(' over ')} never lands on anything opaque`);
    }

    return painted;
}

type Apart = {
    readonly label: string;
    readonly from: Stack;
    readonly to: Stack;
    readonly floor: number;
};

type Gate = {
    readonly colorOf: (token: string, scheme: Scheme) => Rgba;
    readonly paint: (stack: Stack, scheme: Scheme) => Rgba;
    readonly once: (key: string) => boolean;
    readonly fail: (scheme: Scheme, message: string) => void;
};

type Check = {
    readonly label: string;
    readonly foreground: string;
    readonly ground: Stack;
    readonly target: number;
};

function buildChecks(): Check[] {
    const checks: Check[] = [];
    const add = (label: string, foreground: string, ground: Stack, target: number) => checks.push({label, foreground, ground, target});

    for (const intent of INTENTS) {
        for (const fill of ['solid', 'solid-hover', 'solid-active']) {
            add(`${intent}: on-solid over ${fill}`, `--${intent}-on-solid`, [`--${intent}-${fill}`], 4.5);
        }

        add(`${intent}: text on surface`, `--${intent}-text`, ['--surface'], 4.5);
        add(`${intent}: text on soft`, `--${intent}-text`, [`--${intent}-soft`], 4.5);
        add(`${intent}: text on soft-hover`, `--${intent}-text`, [`--${intent}-soft-hover`], 4.5);
        add(`${intent}: foreground on soft`, '--foreground', [`--${intent}-soft`], 4.5);
    }

    for (const elevation of ELEVATIONS) {
        add(`foreground-prominent on ${elevation}`, '--foreground-prominent', [elevation], 4.5);
        add(`foreground on ${elevation}`, '--foreground', [elevation], 4.5);
        add(`foreground-secondary on ${elevation}`, '--foreground-secondary', [elevation], 4.5);
        add(`foreground-subtle on ${elevation}`, '--foreground-subtle', [elevation], 2.8);
        add(`focus-ring on ${elevation}`, '--focus-ring', [elevation], 3);
        add(`surface-stroke on ${elevation}`, '--surface-stroke', [elevation], 1.1);
        add(`surface-stroke-hover on ${elevation}`, '--surface-stroke-hover', [elevation], 1.1);

        for (const foreground of ['--foreground-inverse-prominent', '--foreground-inverse', '--foreground-inverse-secondary']) {
            add(`${foreground.slice(2)} on surface-inverse over ${elevation}`, foreground, [elevation, '--surface-inverse'], 4.5);
        }

        add(`foreground on selection over ${elevation}`, '--foreground', [elevation, '--selection'], 4.5);
    }

    for (const level of ['--surface-sunken', '--surface', '--surface-raised']) {
        add(`surface-stroke-out around ${level}`, '--surface-stroke-out', [level], 1.1);
        add(`surface-stroke-out-hover around ${level}`, '--surface-stroke-out-hover', [level], 1.1);
    }

    return checks;
}

function checkContrast(gate: Gate): void {
    const checks = buildChecks();

    for (const scheme of SCHEMES) {
        for (const check of checks) {
            const foreground = gate.colorOf(check.foreground, scheme);
            const ground = gate.paint(check.ground, scheme);

            if (!gate.once(`contrast|${scheme}|${foreground}|${ground}|${check.target}`)) {
                continue;
            }

            const ratio = contrast(foreground, ground);

            if (ratio + 0.005 < check.target) {
                gate.fail(scheme, `${check.label} — ${ratio.toFixed(2)}, needs ${check.target}`);
            }
        }
    }
}

const SEPARATION: readonly (readonly [string, string])[] = [
    ['--surface-sunken', '--surface'],
    ['--surface-sunken', '--surface-raised'],
    ['--surface', '--background'],
    ['--surface-canvas', '--background'],
    ['--surface-canvas', '--surface']
];

// Only in dark. Light keeps these layers white and separates them with a shadow.
const DARK_SEPARATION: readonly (readonly [string, string])[] = [
    ['--surface-sunken', '--background'],
    ['--surface-raised', '--surface']
];

const SEPARATION_FLOOR = 1.05;

function checkSeparation(gate: Gate): void {
    const separates = (layer: string, other: string, scheme: Scheme) => {
        const first = gate.colorOf(layer, scheme);
        const second = gate.colorOf(other, scheme);

        if (!gate.once(`separation|${scheme}|${first}|${second}`)) {
            return;
        }

        const ratio = contrast(first, second);

        if (ratio + 0.005 < SEPARATION_FLOOR) {
            gate.fail(scheme, `${layer} does not separate from ${other} — ${ratio.toFixed(3)}, needs ${SEPARATION_FLOOR}`);
        }
    };

    for (const scheme of SCHEMES) {
        for (const [layer, other] of SEPARATION) {
            separates(layer, other, scheme);
        }
    }

    for (const [layer, other] of DARK_SEPARATION) {
        separates(layer, other, 'dark');
    }
}

type Step = Apart & {
    readonly direction?: 'lighter' | 'darker';
};

// Just under the smallest step in the library, `--surface-stroke-muted` against `--surface-hover` in dark.
const STATE_FLOOR = 0.018;

function buildSteps(): Step[] {
    const steps: Step[] = [];
    const add = (label: string, from: Stack, to: Stack, floor: number, direction?: 'lighter' | 'darker') => steps.push({label, from, to, floor, direction});

    // The opaque states are only for use on `--surface`. The ink states have to work on all three grounds.
    for (const state of ['--surface-hover', '--surface-active', '--surface-disabled']) {
        add(`${state} on --surface`, ['--surface'], ['--surface', state], STATE_FLOOR);
    }

    for (const state of ['--ink-hover', '--ink-active']) {
        for (const ground of ['--surface', '--surface-raised', '--surface-sunken']) {
            add(`${state} on ${ground}`, [ground], [ground, state], STATE_FLOOR);
        }
    }

    // Leaves out `--surface-active`, because no component draws a muted stroke on a pressed fill.
    for (const ground of ['--surface', '--surface-raised', '--surface-sunken', '--surface-hover']) {
        add(`surface-stroke-muted against ${ground}`, [ground], ['--surface-stroke-muted'], STATE_FLOOR);
    }

    add('surface-stroke to its hover', ['--surface-stroke'], ['--surface-stroke-hover'], STATE_FLOOR);
    add('surface-stroke-out to its hover', ['--surface-raised', '--surface-stroke-out'], ['--surface-raised', '--surface-stroke-out-hover'], STATE_FLOOR);

    for (const intent of INTENTS) {
        add(`${intent}: soft to soft-hover`, [`--${intent}-soft`], [`--${intent}-soft-hover`], STATE_FLOOR);
        add(`${intent}: solid to solid-hover`, [`--${intent}-solid`], [`--${intent}-solid-hover`], STATE_FLOOR);
        add(`${intent}: solid-hover to solid-active`, [`--${intent}-solid-hover`], [`--${intent}-solid-active`], STATE_FLOOR);
    }

    add('selection against surface', ['--surface'], ['--surface', '--selection'], STATE_FLOOR);

    for (const ground of ['--surface', '--surface-canvas']) {
        for (const overlay of ['--overlay-secondary', '--overlay']) {
            add(`${overlay} over ${ground}`, [ground], [ground, overlay], STATE_FLOOR, 'darker');
        }
    }

    add('overlay is deeper than overlay-secondary', ['--surface', '--overlay-secondary'], ['--surface', '--overlay'], 0, 'darker');

    // No minimum step, because the shimmer of `FluxSkeleton` moves and a small step is visible then.
    add('shimmer over --surface-sunken', ['--surface-sunken'], ['--surface-sunken', '--shimmer'], 0, 'lighter');

    return steps;
}

function checkSteps(gate: Gate): void {
    const steps = buildSteps();

    for (const scheme of SCHEMES) {
        for (const measure of steps) {
            const from = gate.paint(measure.from, scheme);
            const to = gate.paint(measure.to, scheme);

            if (!gate.once(`step|${scheme}|${from}|${to}|${measure.floor}|${measure.direction ?? ''}`)) {
                continue;
            }

            const moved = lightness(to) - lightness(from);

            if (measure.direction !== undefined && (measure.direction === 'lighter') !== (moved > 0)) {
                gate.fail(scheme, `${measure.label} — moves ${moved.toFixed(3)} L, has to be ${measure.direction}`);
            } else if (Math.abs(moved) + 0.0005 < measure.floor) {
                gate.fail(scheme, `${measure.label} — moves ${Math.abs(moved).toFixed(3)} L, needs ${measure.floor}`);
            }
        }
    }
}

const TINT_FLOOR = STATE_FLOOR;

function buildDistances(): Apart[] {
    const distances: Apart[] = [];

    for (const intent of INTENTS) {
        for (const ground of ['--surface', '--surface-raised']) {
            distances.push({label: `${intent}: soft against ${ground}`, from: [ground], to: [`--${intent}-soft`], floor: TINT_FLOOR});
        }

        distances.push({label: `${intent}: border against soft`, from: [`--${intent}-soft`], to: [`--${intent}-border`], floor: TINT_FLOOR});
    }

    return distances;
}

function checkDistances(gate: Gate): void {
    const distances = buildDistances();

    for (const scheme of SCHEMES) {
        for (const measure of distances) {
            const from = gate.paint(measure.from, scheme);
            const to = gate.paint(measure.to, scheme);

            if (!gate.once(`distance|${scheme}|${from}|${to}|${measure.floor}`)) {
                continue;
            }

            const apart = distance(from, to);

            if (apart + 0.0005 < measure.floor) {
                gate.fail(scheme, `${measure.label} — ${apart.toFixed(4)} apart, needs ${measure.floor}`);
            }
        }
    }
}

// Half a step of the lightness scale of the palette.
const MUTED_BAND = 0.06;

/**
 * The median lightness distance between the colored solids and `--surface`.
 * Not the mean, because the warning scale is lighter than the rest and would shift it.
 */
function mutedWeight(gate: Gate, scheme: Scheme): number {
    const surface = lightness(gate.paint(['--surface'], scheme));
    const weights = COLORED.map(intent => Math.abs(lightness(gate.colorOf(`--${intent}-solid`, scheme)) - surface)).sort((first, second) => first - second);
    const middle = weights.length / 2;

    return weights.length % 2 === 1 ? weights[Math.floor(middle)] : (weights[middle - 1] + weights[middle]) / 2;
}

function checkMuted(gate: Gate): void {
    for (const scheme of SCHEMES) {
        const target = mutedWeight(gate, scheme);
        const surface = lightness(gate.paint(['--surface'], scheme));

        for (const intent of INTENTS) {
            if (!gate.once(`muted|${scheme}|${intent}`)) {
                continue;
            }

            const weight = Math.abs(lightness(gate.colorOf(`--${intent}-muted`, scheme)) - surface);

            if (Math.abs(weight - target) - 0.0005 > MUTED_BAND) {
                gate.fail(scheme, `${intent}: muted does not carry the weight of the contract — ${weight.toFixed(3)} L from --surface, the colored solids carry ${target.toFixed(3)}`);
            }
        }
    }
}

/** Tokens that have to keep their order on one ground, strongest first. */
type Ramp = {
    readonly label: string;
    readonly ground: Stack;
    readonly tokens: readonly string[];
};

const RAMPS: readonly Ramp[] = [
    {
        label: 'text ramp',
        ground: ['--surface'],
        tokens: ['--foreground-prominent', '--foreground', '--foreground-secondary', '--foreground-subtle', '--foreground-disabled']
    },
    {
        label: 'inverse text ramp',
        ground: ['--surface', '--surface-inverse'],
        tokens: ['--foreground-inverse-prominent', '--foreground-inverse', '--foreground-inverse-secondary']
    },
    {
        label: 'stroke ramp',
        ground: ['--surface'],
        tokens: ['--surface-stroke-hover', '--surface-stroke', '--surface-stroke-muted']
    }
];

function checkRamps(gate: Gate): void {
    for (const scheme of SCHEMES) {
        for (const ramp of RAMPS) {
            const ground = gate.paint(ramp.ground, scheme);

            for (let index = 1; index < ramp.tokens.length; index++) {
                const stronger = gate.colorOf(ramp.tokens[index - 1], scheme);
                const weaker = gate.colorOf(ramp.tokens[index], scheme);

                if (!gate.once(`ramp|${scheme}|${ground}|${stronger}|${weaker}`)) {
                    continue;
                }

                const above = contrast(stronger, ground);
                const below = contrast(weaker, ground);

                if (below >= above) {
                    gate.fail(scheme, `${ramp.label}: ${ramp.tokens[index]} is not below ${ramp.tokens[index - 1]} — ${below.toFixed(2)} against ${above.toFixed(2)}`);
                }
            }
        }
    }
}

// A ring that fades in from `transparent` passes through gray, because `transparent` is black at zero alpha.
// Relative color syntax cannot replace the pair, because the token would stay in one theme.
const TRANSPARENT_PAIRS: readonly (readonly [string, string])[] = [
    ['--focus-ring-transparent', '--focus-ring']
];

function checkTransparent(gate: Gate): void {
    for (const scheme of SCHEMES) {
        for (const [transparent, source] of TRANSPARENT_PAIRS) {
            const faded = gate.colorOf(transparent, scheme);
            const solid = gate.colorOf(source, scheme);

            if (!gate.once(`transparent|${scheme}|${faded}|${solid}`)) {
                continue;
            }

            const drifted = faded.slice(0, 3).some((channel, index) => Math.abs(channel - solid[index]) > 1e-6);

            if (faded[3] !== 0 || drifted) {
                gate.fail(scheme, `${transparent} is not ${source} at zero alpha`);
            }
        }
    }
}

const CHART_CATEGORICAL = Array.from({length: 8}, (_, index) => `--chart-${index + 1}`);
const CHART_RAMP = Array.from({length: 4}, (_, index) => `--chart-ramp-${index + 1}`);
const CHART_WIDE = Array.from({length: 17}, (_, index) => `--chart-colorful-${index + 1}`);

const CHART_FLOOR = 2.1;

// The opacity of the fill under the line of an area series.
const CHART_AREA_ALPHA = 0.25;
const CHART_AREA_FLOOR = 0.08;

// The wide set has more colors, so they are closer together by design.
const CHART_APART = {categorical: 0.08, wide: 0.04} as const;

function checkCharts(gate: Gate): void {
    for (const scheme of SCHEMES) {
        const surface = gate.paint(['--surface'], scheme);

        // Without the paint step, a translucent token would measure further from the ground as it gets fainter.
        const onSurface = (token: string) => gate.paint(['--surface', token], scheme);

        // The key is the token name. A key on the color would skip the second of two tokens with the same color.
        const against = (label: string, token: string, target: number) => {
            if (!gate.once(`chart|${scheme}|${token}|${target}`)) {
                return;
            }

            const ratio = contrast(gate.colorOf(token, scheme), surface);

            if (ratio + 0.005 < target) {
                gate.fail(scheme, `${label} — ${ratio.toFixed(2)}, needs ${target}`);
            }
        };

        const apart = (label: string, first: string, second: string, floor: number) => {
            const measured = distance(onSurface(first), onSurface(second));

            if (measured + 0.0005 < floor) {
                gate.fail(scheme, `${label} — ${measured.toFixed(4)} apart, needs ${floor}`);
            }
        };

        for (const token of [...CHART_CATEGORICAL, ...CHART_WIDE, '--chart-positive', '--chart-negative']) {
            against(`${token.slice(2)} on surface`, token, CHART_FLOOR);
        }

        against('chart-label on surface', '--chart-label', 4.5);

        if (gate.once(`chart-grid|${scheme}`)) {
            apart('chart-grid on surface', '--chart-grid', '--surface', TINT_FLOOR);
        }

        if (gate.once(`chart-direction|${scheme}`)) {
            apart('chart-positive against chart-negative', '--chart-positive', '--chart-negative', CHART_APART.categorical);
        }

        if (gate.once(`chart-ramp|${scheme}`)) {
            const ratios = CHART_RAMP.map(token => contrast(gate.colorOf(token, scheme), surface));

            for (let index = 1; index < ratios.length; index++) {
                if (ratios[index] <= ratios[index - 1]) {
                    gate.fail(scheme, `chart-ramp-${index + 1} — ${ratios[index].toFixed(2)}, not above chart-ramp-${index} at ${ratios[index - 1].toFixed(2)}`);
                }
            }

            const top = ratios[ratios.length - 1];

            if (top + 0.005 < CHART_FLOOR) {
                gate.fail(scheme, `chart-ramp top — ${top.toFixed(2)}, needs ${CHART_FLOOR}`);
            }

            apart('chart-ramp-1 on surface', CHART_RAMP[0], '--surface', TINT_FLOOR);
        }

        // The fill multiplies its opacity with the alpha of the series color.
        for (const token of CHART_CATEGORICAL) {
            if (!gate.once(`chart-area|${scheme}|${token}`)) {
                continue;
            }

            const [red, green, blue, alpha] = gate.colorOf(token, scheme);
            const filled = over([red, green, blue, alpha * CHART_AREA_ALPHA], surface);
            const measured = distance(filled, surface);

            if (measured + 0.0005 < CHART_AREA_FLOOR) {
                gate.fail(scheme, `${token.slice(2)} area fill — ${measured.toFixed(4)} apart, needs ${CHART_AREA_FLOOR}`);
            }
        }

        for (const [set, tokens, floor] of [['categorical', CHART_CATEGORICAL, CHART_APART.categorical], ['wide', CHART_WIDE, CHART_APART.wide]] as const) {
            if (!gate.once(`chart-apart|${scheme}|${set}`)) {
                continue;
            }

            let closest = {first: tokens[0], second: tokens[1], measured: Infinity};

            for (let first = 0; first < tokens.length; first++) {
                for (let second = first + 1; second < tokens.length; second++) {
                    const measured = distance(onSurface(tokens[first]), onSurface(tokens[second]));

                    if (measured < closest.measured) {
                        closest = {first: tokens[first], second: tokens[second], measured};
                    }
                }
            }

            apart(`${set} ${closest.first.slice(2)} against ${closest.second.slice(2)}`, closest.first, closest.second, floor);
        }
    }
}

// Numbers published with the proof of concept. If these differ, the script is wrong and not the tokens.
const ANCHORS: readonly (readonly [string, Scheme, string, string, number])[] = [
    ['primary button label, dark', 'dark', '--primary-on-solid', '--primary-solid', 5.61],
    ['focus ring, dark', 'dark', '--focus-ring', '--surface', 6.75],
    ['surface against page, dark', 'dark', '--surface', '--background', 1.08]
];

function checkAnchors(colorOf: (token: string, scheme: Scheme) => Rgba): string[] {
    const drift: string[] = [];

    for (const [label, scheme, foreground, background, expected] of ANCHORS) {
        const ratio = contrast(colorOf(foreground, scheme), colorOf(background, scheme));

        if (Math.abs(ratio - expected) > 0.02) {
            drift.push(`${label} — ${ratio.toFixed(2)}, published ${expected.toFixed(2)}`);
        }
    }

    return drift;
}

// No check covers `--surface-loader`. It is `--surface` at .75 alpha over `--surface`, so it always measures zero.
function main(): number {
    const colorOf = loadColors();
    const failures: string[] = [];
    const seen = new Set<string>();
    let total = 0;

    const gate: Gate = {
        colorOf,
        paint: (stack, scheme) => paintStack(colorOf, stack, scheme),

        // In light, several elevation tokens have the same value. This counts each distinct pair once.
        once: key => {
            if (seen.has(key)) {
                return false;
            }

            seen.add(key);
            total++;

            return true;
        },

        fail: (scheme, message) => failures.push(`${scheme.padEnd(5)} ${message}`)
    };

    checkContrast(gate);
    checkSeparation(gate);
    checkSteps(gate);
    checkDistances(gate);
    checkMuted(gate);
    checkRamps(gate);
    checkTransparent(gate);
    checkCharts(gate);

    const drift = checkAnchors(colorOf);

    if (drift.length > 0) {
        console.error('Published anchors do not match:');
        drift.forEach(line => console.error(`  ${line}`));
        console.error('');
    }

    if (failures.length > 0) {
        console.error(`${total} checks, ${failures.length} failures:`);
        failures.forEach(line => console.error(`  ${line}`));

        return 1;
    }

    console.log(`${total} checks, 0 failures`);

    return drift.length > 0 ? 1 : 0;
}

// @ts-ignore
if (import.meta.main) {
    // @ts-ignore
    process.exit(main());
}
