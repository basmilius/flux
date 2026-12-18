<template>
    <FluxStatisticsChartPane
        icon="chart-pie"
        title="Channel mix"
        :aspect-ratio="1.4">
        <FluxStatisticsPolarAreaChart :slices="slices"/>

        <template #legend>
            <FluxStatisticsLegend/>
        </template>
    </FluxStatisticsChartPane>
</template>

<script
    setup
    lang="ts">
    import { FluxStatisticsChartPane, FluxStatisticsLegend, FluxStatisticsPolarAreaChart } from '@flux-ui/statistics';
    import type { FluxStatisticsChartPieSlice } from '@flux-ui/types';

    const slices: FluxStatisticsChartPieSlice[] = [
        { name: 'Email', value: 38, color: 'primary', icon: 'paper-plane' },
        { name: 'Search', value: 52, color: 'success', icon: 'magnifying-glass' },
        { name: 'Direct', value: 22, color: 'info', icon: 'globe' },
        { name: 'Social', value: 18, color: 'warning', icon: 'message' }
    ];
</script>
