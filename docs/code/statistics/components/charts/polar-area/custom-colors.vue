<template>
    <FluxStatisticsChartPane
        icon="chart-pie"
        title="Operational status"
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
        { name: 'Healthy', value: 62, color: 'success' },
        { name: 'Degraded', value: 24, color: 'warning' },
        { name: 'Down', value: 10, color: 'danger' },
        { name: 'Unknown', value: 4, color: 'gray' }
    ];
</script>
