import type { FluxStatisticsChartBoxPlotSeries } from '@flux-ui/types';
import { merge } from 'lodash-es';
import type { EChartsOption } from '~flux/statistics/composable';
import { toBoxPlotSeries } from '../../series';
import type { TooltipStyleClasses, Translator } from '../../tooltips';
import { buildBoxPlotTooltip } from '../../tooltips';
import { buildCartesianBaseOptions } from '../buildCartesianBaseOptions';

export interface BoxPlotChartOptionsInput {
    readonly series: readonly FluxStatisticsChartBoxPlotSeries[];
    readonly labels?: readonly string[];
    readonly palette: readonly string[];
    readonly t: Translator;
    readonly styles: TooltipStyleClasses;
    readonly tooltip?: boolean;
    readonly xAxisLabels?: boolean;
    readonly yAxisLabels?: boolean;
    readonly splitLines?: boolean;
    readonly advancedOptions?: EChartsOption;
}

function resolveBoxPlotLabels(
    series: readonly FluxStatisticsChartBoxPlotSeries[],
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

export function buildBoxPlotChartOptions(input: BoxPlotChartOptionsInput): EChartsOption {
    const {
        series, labels, palette, t, styles,
        tooltip = false,
        xAxisLabels = false, yAxisLabels = false, splitLines = false,
        advancedOptions = {}
    } = input;

    const xLabels = resolveBoxPlotLabels(series, labels);
    const base = buildCartesianBaseOptions({xAxisLabels, yAxisLabels, splitLines, minPadding: 12});

    const xAxisOverride: EChartsOption | undefined = xLabels
        ? {xAxis: {type: 'category', data: xLabels as string[]}}
        : undefined;

    const tooltipOptions: EChartsOption = tooltip
        ? buildBoxPlotTooltip({t, styles, getSeries: () => series, getPalette: () => palette})
        : {tooltip: {show: false}};

    const echartsSeries = series.map((entry, i) =>
        toBoxPlotSeries({...entry, name: entry.name ? t(String(entry.name)) : undefined}, palette[i])
    );

    return merge({}, base, xAxisOverride ?? {}, tooltipOptions, advancedOptions, {series: echartsSeries, color: palette});
}
