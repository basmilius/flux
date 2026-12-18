import type { FluxStatisticsChartColor, FluxStatisticsChartPieSlice } from '@flux-ui/types';
import { computed, type ComputedRef, inject, useTemplateRef } from 'vue';
import { useTranslate } from '~flux/statistics/composable/private';
import { CHART_DEFAULT_COLORS, type FluxStatisticsChartTooltipItem, resolveChartColor, type Translator } from '~flux/statistics/util';
import useChartHoverSync from './useChartHoverSync';
import { type ChartLegendContext, type ChartLegendItem, FluxStatisticsChartLegendInjectionKey, useChartLegendItems } from './useChartLegend';
import type { EChartsInstance } from './useECharts';

export interface UseChartSlicesSetupReturn {
    readonly t: Translator;
    readonly palette: ComputedRef<readonly FluxStatisticsChartColor[]>;
    readonly tooltipItems: ComputedRef<readonly FluxStatisticsChartTooltipItem[]>;
    readonly legendContext: ChartLegendContext | null;
    readonly chartInstance: ComputedRef<EChartsInstance | null>;
}

export default function useChartSlicesSetup(
    slicesGetter: () => readonly FluxStatisticsChartPieSlice[]
): UseChartSlicesSetupReturn {
    const t = useTranslate();
    const legendContext = inject(FluxStatisticsChartLegendInjectionKey, null);
    const chartRef = useTemplateRef<{ chartInstance: EChartsInstance | null } | null>('chartRef');
    const chartInstance = computed<EChartsInstance | null>(() => chartRef.value?.chartInstance ?? null);

    useChartHoverSync(chartInstance, legendContext, {mode: 'data'});

    const palette = computed<readonly FluxStatisticsChartColor[]>(() =>
        slicesGetter().map((slice, i) => resolveChartColor(slice.color) ?? CHART_DEFAULT_COLORS[i % CHART_DEFAULT_COLORS.length])
    );

    const tooltipItems = computed<readonly FluxStatisticsChartTooltipItem[]>(() =>
        slicesGetter().map((slice, i) => ({
            name: slice.name,
            value: slice.formatted ?? slice.value,
            color: palette.value[i],
            icon: slice.icon,
            seriesIndex: 0,
            dataIndex: i
        }))
    );

    const legendItems = computed<readonly ChartLegendItem[]>(() =>
        slicesGetter().map((slice, i) => ({
            color: palette.value[i],
            icon: slice.icon,
            label: slice.name ? t(String(slice.name)) : '',
            value: slice.formatted ?? slice.value
        }))
    );

    useChartLegendItems(legendContext, () => legendItems.value);

    return {t, palette, tooltipItems, legendContext, chartInstance};
}
