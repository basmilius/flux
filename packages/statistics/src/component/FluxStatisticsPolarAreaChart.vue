<template>
    <Chart
        ref="chartRef"
        :options="mergedOptions"/>
</template>

<script
    lang="ts"
    setup>
    import type { FluxStatisticsChartPieSlice } from '@flux-ui/types';
    import { PieChart } from 'echarts/charts';
    import { use } from 'echarts/core';
    import { computed } from 'vue';
    import { type EChartsOption, useChartSlicesSetup } from '~flux/statistics/composable';
    import { buildPolarAreaChartOptions, type FluxStatisticsChartTooltipValueFormatter } from '~flux/statistics/util';
    import { Chart } from './primitive';
    import $style from '~flux/statistics/css/Chart.module.scss';

    const {
        advancedOptions,
        slices,
        title,
        tooltip = false,
        tooltipValueFormatter
    } = defineProps<{
        readonly advancedOptions?: EChartsOption;
        readonly slices: readonly FluxStatisticsChartPieSlice[];
        readonly title?: string;
        readonly tooltip?: boolean;
        readonly tooltipValueFormatter?: FluxStatisticsChartTooltipValueFormatter;
    }>();

    use([PieChart]);

    const {t, palette, tooltipItems} = useChartSlicesSetup(() => slices);

    const mergedOptions = computed(() => buildPolarAreaChartOptions({
        slices,
        palette: palette.value,
        tooltipItems: tooltipItems.value,
        title,
        t,
        styles: $style,
        tooltip,
        tooltipValueFormatter,
        advancedOptions
    }));
</script>
