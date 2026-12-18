<template>
    <div
        data-sparkline
        :class="$style.statisticsSparkline"
        :style="{
            '--color': resolvedColor
        }">
        <div
            ref="chart"
            :class="$style.statisticsSparklineChart"/>
    </div>
</template>

<script
    lang="ts"
    setup>
    import type { FluxStatisticsChartColor } from '@flux-ui/types';
    import { merge } from 'lodash-es';
    import { computed, useTemplateRef } from 'vue';
    import { type EChartsOption, useECharts } from '~flux/statistics/composable';
    import { buildSparklineOptions, deepResolveCssVars, resolveChartColor, useCssVarVersion } from '~flux/statistics/util';
    import $style from '~flux/statistics/css/Sparkline.module.scss';

    const {
        advancedOptions = {},
        color,
        data,
        variant = 'line'
    } = defineProps<{
        readonly advancedOptions?: EChartsOption;
        readonly color?: FluxStatisticsChartColor;
        readonly data: readonly number[];
        readonly variant?: 'line' | 'bar' | 'area';
    }>();

    const chart = useTemplateRef('chart');

    const themeVersion = useCssVarVersion();

    const resolvedColor = computed(() => resolveChartColor(color));

    const mergedOptions = computed<EChartsOption>(() => {
        themeVersion.value;

        const merged = merge(
            {},
            buildSparklineOptions(variant, resolvedColor.value ?? 'var(--chart-1)', data),
            advancedOptions
        );

        return deepResolveCssVars(merged, chart.value);
    });

    useECharts(chart, mergedOptions);
</script>
