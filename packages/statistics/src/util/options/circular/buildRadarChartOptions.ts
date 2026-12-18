import type { FluxStatisticsChartRadarIndicator, FluxStatisticsChartRadarSeries } from '@flux-ui/types';
import { merge } from 'lodash-es';
import type { EChartsOption } from '~flux/statistics/composable';
import { toRadarSeries } from '../../series';
import type { TooltipStyleClasses, Translator } from '../../tooltips';
import { buildRadarTooltip } from '../../tooltips';
import { CHART_TEXT_2XSMALL } from '../../typography';
import { buildCircularBaseOptions } from '../buildCircularBaseOptions';

export interface RadarChartOptionsInput {
    readonly series: readonly FluxStatisticsChartRadarSeries[];
    readonly indicators: readonly FluxStatisticsChartRadarIndicator[];
    readonly palette: readonly string[];
    readonly t: Translator;
    readonly styles: TooltipStyleClasses;
    readonly tooltip?: boolean;
    readonly advancedOptions?: EChartsOption;
}

export function buildRadarChartOptions(input: RadarChartOptionsInput): EChartsOption {
    const {series, indicators, palette, t, styles, tooltip = false, advancedOptions = {}} = input;

    const radarConfig: EChartsOption = {
        radar: {
            indicator: indicators.map(indicator => ({name: t(String(indicator.name)), max: indicator.max})),
            splitLine: {lineStyle: {color: 'var(--chart-grid)'}},
            splitArea: {show: false},
            axisLine: {lineStyle: {color: 'var(--chart-grid)'}},
            axisName: {
                color: 'var(--chart-label)',
                ...CHART_TEXT_2XSMALL,
                fontWeight: 500
            }
        }
    };

    const tooltipOptions: EChartsOption = tooltip
        ? buildRadarTooltip({
            t,
            styles,
            getSeries: () => series,
            getIndicators: () => indicators,
            getPalette: () => palette
        })
        : {tooltip: {show: false}};

    const echartsSeries = [toRadarSeries(
        series.map(entry => ({...entry, name: entry.name ? t(String(entry.name)) : undefined})),
        palette
    )];

    return merge({}, buildCircularBaseOptions(), radarConfig, tooltipOptions, advancedOptions, {series: echartsSeries, color: palette});
}
