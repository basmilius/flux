import type { FluxStatisticsChartColor } from '@flux-ui/types';
import { CHART_DEFAULT_COLORS } from './util';
import './css/index.scss';

export * from './component';

export type { EChartsInstance, EChartsOption, FluxStatisticsLegendVariant, UseEChartsReturn } from './composable';
export { useECharts } from './composable';

export type { FluxStatisticsChartTooltipItem, FluxStatisticsChartTooltipValueFormatter } from './util';

export const CHART_COLORS: readonly FluxStatisticsChartColor[] = CHART_DEFAULT_COLORS;

export const CHART_COLORFUL_COLORS: readonly FluxStatisticsChartColor[] = Array.from(
    {length: 17},
    (_, index): FluxStatisticsChartColor => `var(--chart-colorful-${index + 1})`
);
