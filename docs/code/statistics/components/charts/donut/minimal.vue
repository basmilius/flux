<template>
    <FluxStatisticsChartPane
        icon="chart-pie"
        title="Disk usage"
        :aspect-ratio="1.5">
        <FluxStatisticsDonutChart :slices="slices"/>
    </FluxStatisticsChartPane>
</template>

<script
    setup
    lang="ts">
    import { FluxStatisticsChartPane, FluxStatisticsDonutChart } from '@flux-ui/statistics';
    import type { FluxStatisticsChartPieSlice } from '@flux-ui/types';

    const slices: FluxStatisticsChartPieSlice[] = [
        { name: 'Used', value: 78, color: 'primary' },
        { name: 'Free', value: 22, color: 'gray' }
    ];
</script>
