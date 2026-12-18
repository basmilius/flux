import type { FluxStatisticsChartCandlestickSeries } from '@flux-ui/types';
import { merge } from 'lodash-es';
import type { ChartLegendItem, EChartsOption } from '~flux/statistics/composable';
import { resolveChartColor, toCandlestickSeries } from '../../series';
import type { TooltipStyleClasses, Translator } from '../../tooltips';
import { buildCandlestickTooltip } from '../../tooltips';
import { buildCartesianBaseOptions } from '../buildCartesianBaseOptions';

export interface CandlestickChartOptionsInput {
    readonly series: readonly FluxStatisticsChartCandlestickSeries[];
    readonly labels?: readonly string[];
    readonly t: Translator;
    readonly styles: TooltipStyleClasses;
    readonly tooltip?: boolean;
    readonly xAxisLabels?: boolean;
    readonly yAxisLabels?: boolean;
    readonly splitLines?: boolean;
    readonly advancedOptions?: EChartsOption;
}

function resolveCandlestickLabels(
    series: readonly FluxStatisticsChartCandlestickSeries[],
    labels?: readonly string[]
): readonly string[] | undefined {
    if (labels) {
        return labels;
    }

    for (const entry of series) {
        const fromPoints = entry.data.map(point => point.label ?? '').filter(Boolean);

        if (fromPoints.length > 0) {
            return entry.data.map(point => point.label ?? '');
        }
    }

    return undefined;
}

export function candlestickLegendItemBuilder(series: FluxStatisticsChartCandlestickSeries, _color: string, index: number, t: Translator): readonly ChartLegendItem[] {
    return [
        {
            color: resolveChartColor(series.positiveColor) ?? 'var(--chart-positive)',
            icon: series.icon,
            label: t('Up'),
            seriesIndex: index
        },
        {
            color: resolveChartColor(series.negativeColor) ?? 'var(--chart-negative)',
            label: t('Down'),
            seriesIndex: index
        }
    ];
}

export function buildCandlestickChartOptions(input: CandlestickChartOptionsInput): EChartsOption {
    const {
        series, labels, t, styles,
        tooltip = false,
        xAxisLabels = false, yAxisLabels = false, splitLines = false,
        advancedOptions = {}
    } = input;

    const xLabels = resolveCandlestickLabels(series, labels);
    const base = buildCartesianBaseOptions({scale: true, xAxisLabels, yAxisLabels, splitLines, minPadding: 12});

    const xAxisOverride: EChartsOption | undefined = xLabels
        ? {xAxis: {type: 'category', data: xLabels as string[]}}
        : undefined;

    const tooltipOptions: EChartsOption = tooltip
        ? buildCandlestickTooltip({t, styles, getSeries: () => series})
        : {tooltip: {show: false}};

    const echartsSeries = series.map(entry =>
        toCandlestickSeries({...entry, name: entry.name ? t(String(entry.name)) : undefined})
    );

    return merge({}, base, xAxisOverride ?? {}, tooltipOptions, advancedOptions, {series: echartsSeries});
}
