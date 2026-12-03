<template>
    <div
        ref="chart"
        :class="$style.statisticsChart"/>
</template>

<script
    lang="ts"
    setup>
    import { merge } from 'lodash-es';
    import { computed, useTemplateRef } from 'vue';
    import type { EChartsOption } from '~flux/statistics/composable';
    import { useEChartsCore } from '~flux/statistics/composable/private';
    import { buildBaseOptions, deepResolveCssVars, useCssVarVersion } from '~flux/statistics/util';
    import $style from '~flux/statistics/css/Chart.module.scss';

    const {
        options = {}
    } = defineProps<{
        readonly options?: EChartsOption;
    }>();

    const chart = useTemplateRef('chart');

    const defaults = buildBaseOptions();

    const themeVersion = useCssVarVersion();

    const mergedOptions = computed<EChartsOption>(() => {
        themeVersion.value;

        const merged: EChartsOption = merge({}, defaults, options);

        if (options.color !== undefined) {
            merged.color = options.color;
        }

        if (options.series !== undefined) {
            merged.series = options.series;
        }

        return deepResolveCssVars(merged, chart.value);
    });

    const {chartInstance} = useEChartsCore(chart, mergedOptions);

    defineExpose({chartInstance});
</script>
