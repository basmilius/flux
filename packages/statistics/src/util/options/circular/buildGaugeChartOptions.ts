import type { FluxStatisticsChartColor, FluxStatisticsChartGaugeSeries } from '@flux-ui/types';
import { merge } from 'lodash-es';
import type { ChartLegendItem, EChartsOption } from '~flux/statistics/composable';
import { toGaugeSeries } from '../../series';
import type { TooltipStyleClasses, Translator } from '../../tooltips';
import { buildGaugeTooltip } from '../../tooltips';
import { buildCircularBaseOptions } from '../buildCircularBaseOptions';

export interface GaugeChartOptionsInput {
    readonly series: readonly FluxStatisticsChartGaugeSeries[];
    readonly palette: readonly string[];
    readonly t: Translator;
    readonly styles: TooltipStyleClasses;
    readonly tooltip?: boolean;
    readonly advancedOptions?: EChartsOption;
}

export function gaugeLegendItemBuilder(
    series: FluxStatisticsChartGaugeSeries,
    color: FluxStatisticsChartColor,
    _index: number,
    t: Translator
): ChartLegendItem {
    return {
        color,
        icon: series.icon,
        label: series.name ? t(String(series.name)) : '',
        value: series.value
    };
}

export function buildGaugeChartOptions(input: GaugeChartOptionsInput): EChartsOption {
    const {series, palette, t, styles, tooltip = false, advancedOptions = {}} = input;

    const tooltipOptions: EChartsOption = tooltip
        ? buildGaugeTooltip({t, styles, getSeries: () => series, getPalette: () => palette})
        : {tooltip: {show: false}};

    const echartsSeries = series.map((entry, i) =>
        toGaugeSeries({...entry, name: entry.name ? t(String(entry.name)) : entry.name}, palette[i], i, series.length)
    );

    return merge({}, buildCircularBaseOptions(), tooltipOptions, advancedOptions, {series: echartsSeries, color: palette});
}
