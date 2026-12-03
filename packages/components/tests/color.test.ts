import { describe, expect, test } from 'bun:test';
import { isFluxColor, tagColor } from '../src/util/color';

describe('color', () => {
    test('recognizes every FluxColor name and nothing else', () => {
        expect(['gray', 'primary', 'danger', 'info', 'success', 'warning'].every(isFluxColor)).toBe(true);
        expect(isFluxColor('Primary')).toBe(false);
        expect(isFluxColor('red')).toBe(false);
        expect(isFluxColor('#6366f1')).toBe(false);
        expect(isFluxColor(undefined)).toBe(false);
    });

    test('passes a FluxColor name to the tag as its own color', () => {
        expect(tagColor('primary')).toEqual({color: 'primary'});
    });

    test('mixes a CSS color into the tag intent roles', () => {
        const {color, style} = tagColor('#6366f1');

        expect(color).toBeUndefined();
        expect(style?.['--intent-muted']).toBe('#6366f1');
        expect(style?.['--intent-border']).toBe('color-mix(in oklab, #6366f1 45%, var(--surface-stroke))');
    });

    test('leaves the tag neutral without a color', () => {
        expect(tagColor(undefined)).toEqual({});
        expect(tagColor('')).toEqual({});
    });
});
