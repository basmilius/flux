import type { EChartsOption } from '~flux/statistics/composable';
import { renderTooltip } from './render';
import type { FluxStatisticsChartTooltipItem, TooltipParam, TooltipStyleClasses, Translator } from './types';

export interface HeatmapTooltipPoint {
    readonly x: string | number;
    readonly y: string | number;
    readonly value: number;
    readonly formatted?: string;
}

export interface HeatmapTooltipInput {
    readonly t: Translator;
    readonly styles: TooltipStyleClasses;
    readonly getSeries: () => readonly { readonly name?: string; readonly data: readonly HeatmapTooltipPoint[] }[];
}

export function buildHeatmapTooltip(input: HeatmapTooltipInput): EChartsOption {
    const {t, styles, getSeries} = input;

    const formatter = (params: TooltipParam | TooltipParam[]): string => {
        const param = Array.isArray(params) ? params[0] : params;

        if (!param) {
            return '';
        }

        const series = getSeries();
        const seriesIndex = param.seriesIndex ?? 0;
        const dataIndex = param.dataIndex ?? 0;
        const entry = series[seriesIndex];
        const point = entry?.data[dataIndex];

        if (!entry || !point) {
            return '';
        }

        const seriesName = entry.name ? t(String(entry.name)) : '';
        const xLabel = t(String(point.x));
        const yLabel = t(String(point.y));
        const title = [seriesName, `${xLabel} · ${yLabel}`].filter(Boolean).join(' — ');

        const items: FluxStatisticsChartTooltipItem[] = [
            {name: '', value: point.formatted ?? point.value, color: 'var(--chart-ramp-4)'}
        ];

        return renderTooltip(t, styles, title, items);
    };

    return {
        tooltip: {
            show: true,
            trigger: 'item',
            formatter: formatter as never
        }
    };
}
