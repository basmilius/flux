<template>
    <FluxStatisticsChartPane
        icon="chart-pie"
        title="Team allocation"
        :aspect-ratio="1.4">
        <FluxStatisticsPolarAreaChart :slices="slices"/>
    </FluxStatisticsChartPane>
</template>

<script
    setup
    lang="ts">
    import { FluxStatisticsChartPane, FluxStatisticsPolarAreaChart } from '@flux-ui/statistics';
    import type { FluxStatisticsChartPieSlice } from '@flux-ui/types';

    const slices: FluxStatisticsChartPieSlice[] = [
        { name: 'Engineering', value: 52 },
        { name: 'Design', value: 28 },
        { name: 'Support', value: 18 }
    ];
</script>
