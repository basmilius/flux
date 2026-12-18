import type { FluxColor } from '@flux-ui/types';

export type FluxTagColor = {
    readonly color?: FluxColor;
    readonly style?: Record<string, string>;
};

const FLUX_COLORS: ReadonlySet<string> = new Set<FluxColor>(['gray', 'primary', 'danger', 'info', 'success', 'warning']);

export function isFluxColor(value: unknown): value is FluxColor {
    return typeof value === 'string' && FLUX_COLORS.has(value);
}

/**
 * Returns the props that color a {@link FluxTag}. With a CSS color the text keeps the neutral intent, because
 * bright colors do not read on their own tint.
 */
export function tagColor(color?: FluxColor | string): FluxTagColor {
    if (!color) {
        return {};
    }

    if (isFluxColor(color)) {
        return {color};
    }

    return {
        style: {
            '--intent-muted': color,
            '--intent-soft': `color-mix(in oklab, ${color} 18%, var(--surface))`,
            '--intent-border': `color-mix(in oklab, ${color} 45%, var(--surface-stroke))`
        }
    };
}
