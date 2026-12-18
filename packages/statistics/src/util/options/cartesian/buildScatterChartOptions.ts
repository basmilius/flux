import type { FluxStatisticsChartScatterSeries } from '@flux-ui/types';
import { merge } from 'lodash-es';
import type { EChartsOption } from '~flux/statistics/composable';
import { toScatterSeries } from '../../series';
import type { FluxStatisticsChartTooltipValueFormatter, TooltipStyleClasses, Translator } from '../../tooltips';
import { buildCartesianTooltip } from '../../tooltips';
import { buildCartesianBaseOptions } from '../buildCartesianBaseOptions';

export interface ScatterChartOptionsInput {
    readonly series: readonly FluxStatisticsChartScatterSeries[];
    readonly palette: readonly string[];
    readonly t: Translator;
    readonly styles: TooltipStyleClasses;
    readonly tooltip?: boolean;
    readonly tooltipValueFormatter?: FluxStatisticsChartTooltipValueFormatter;
    readonly xAxisLabels?: boolean;
    readonly yAxisLabels?: boolean;
    readonly splitLines?: boolean;
    readonly advancedOptions?: EChartsOption;
}

export function buildScatterChartOptions(input: ScatterChartOptionsInput): EChartsOption {
    const {
        series, palette, t, styles,
        tooltip = false, tooltipValueFormatter,
        xAxisLabels = false, yAxisLabels = false, splitLines = false,
        advancedOptions = {}
    } = input;

    const base = buildCartesianBaseOptions({
        xAxisType: 'value',
        yAxisType: 'value',
        scale: true,
        xAxisLabels,
        yAxisLabels,
        splitLines,
        minPadding: 12
    });

    const tooltipOptions: EChartsOption = tooltip
        ? buildCartesianTooltip({t, styles, getSeriesIcons: () => series.map(entry => entry.icon), valueFormatter: tooltipValueFormatter})
        : {tooltip: {show: false}};

    const echartsSeries = series.map((entry, i) =>
        toScatterSeries({...entry, name: entry.name ? t(String(entry.name)) : undefined}, palette[i])
    );

    return merge({}, base, tooltipOptions, advancedOptions, {series: echartsSeries, color: palette});
}
