import type { FluxStatisticsChartPieSlice } from '@flux-ui/types';
import { merge } from 'lodash-es';
import type { EChartsOption } from '~flux/statistics/composable';
import { toPolarAreaSeries } from '../../series';
import type { FluxStatisticsChartTooltipItem, FluxStatisticsChartTooltipValueFormatter, TooltipStyleClasses, Translator } from '../../tooltips';
import { buildSharedItemTooltip } from '../../tooltips';
import { buildCircularBaseOptions } from '../buildCircularBaseOptions';

export interface PolarAreaChartOptionsInput {
    readonly slices: readonly FluxStatisticsChartPieSlice[];
    readonly palette: readonly string[];
    readonly tooltipItems: readonly FluxStatisticsChartTooltipItem[];
    readonly title?: string;
    readonly t: Translator;
    readonly styles: TooltipStyleClasses;
    readonly tooltip?: boolean;
    readonly tooltipValueFormatter?: FluxStatisticsChartTooltipValueFormatter;
    readonly advancedOptions?: EChartsOption;
}

export function buildPolarAreaChartOptions(input: PolarAreaChartOptionsInput): EChartsOption {
    const {slices, palette, tooltipItems, title, t, styles, tooltip = false, tooltipValueFormatter, advancedOptions = {}} = input;

    const tooltipOptions: EChartsOption = tooltip
        ? buildSharedItemTooltip({t, styles, getItems: () => tooltipItems, getTitle: () => title, valueFormatter: tooltipValueFormatter})
        : {tooltip: {show: false}};

    const echartsSeries = [toPolarAreaSeries(slices, palette)];

    return merge({}, buildCircularBaseOptions(), tooltipOptions, advancedOptions, {series: echartsSeries, color: palette});
}
