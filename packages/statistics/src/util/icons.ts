import { escapeAttr } from '@basmilius/utils';
import { getIcon } from '@flux-ui/components';
import type { FluxIconName } from '@flux-ui/types';

export function renderIconSvg(name: FluxIconName | undefined, color: string, size: number = 14): string {
    if (!name) {
        return '';
    }

    const icon = getIcon(name);

    if (!icon) {
        return '';
    }

    const [width, height, , , pathData] = icon;
    const paths = Array.isArray(pathData) ? pathData : [pathData];
    const safeColor = escapeAttr(color);
    const pathElements = paths.map(d => `<path d="${escapeAttr(d)}" fill="${safeColor}"/>`).join('');

    return `<svg viewBox="0 0 ${width} ${height}" width="${size}" height="${size}" focusable="false" aria-hidden="true">${pathElements}</svg>`;
}
