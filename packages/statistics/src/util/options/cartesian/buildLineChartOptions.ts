import type { FluxStatisticsChartLineSeries } from '@flux-ui/types';
import { merge } from 'lodash-es';
import type { EChartsOption } from '~flux/statistics/composable';
import { cartesianFallbackLabels, extractLabels, toLineSeries } from '../../series';
import type { FluxStatisticsChartTooltipValueFormatter, TooltipStyleClasses, Translator } from '../../tooltips';
import { buildCartesianTooltip } from '../../tooltips';
import { buildCartesianBaseOptions } from '../buildCartesianBaseOptions';

export interface LineChartOptionsInput {
    readonly series: readonly FluxStatisticsChartLineSeries[];
    readonly labels?: readonly string[];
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

export function buildLineChartOptions(input: LineChartOptionsInput): EChartsOption {
    const {
        series, labels, palette, t, styles,
        tooltip = false, tooltipValueFormatter,
        xAxisLabels = false, yAxisLabels = false, splitLines = false,
        advancedOptions = {}
    } = input;

    const xLabels = labels ?? extractLabels(series) ?? cartesianFallbackLabels(series);
    const base = buildCartesianBaseOptions({xAxisLabels, yAxisLabels, splitLines});
    const xAxisOverride: EChartsOption = {xAxis: {type: 'category', data: xLabels as string[], boundaryGap: false}};

    const tooltipOptions: EChartsOption = tooltip
        ? buildCartesianTooltip({t, styles, getSeriesIcons: () => series.map(entry => entry.icon), valueFormatter: tooltipValueFormatter})
        : {tooltip: {show: false}};

    const echartsSeries = series.map((entry, i) =>
        toLineSeries({...entry, name: entry.name ? t(String(entry.name)) : undefined}, palette[i])
    );

    return merge({}, base, xAxisOverride, tooltipOptions, advancedOptions, {series: echartsSeries, color: palette});
}
