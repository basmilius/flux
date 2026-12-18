<template>
    <FluxStatisticsChartPane
        icon="chart-pie"
        title="Storage breakdown"
        :aspect-ratio="1.5">
        <FluxStatisticsPieChart :slices="slices"/>
    </FluxStatisticsChartPane>
</template>

<script
    setup
    lang="ts">
    import { FluxStatisticsChartPane, FluxStatisticsPieChart } from '@flux-ui/statistics';
    import type { FluxStatisticsChartPieSlice } from '@flux-ui/types';

    const slices: FluxStatisticsChartPieSlice[] = [
        { name: 'Used', value: 64 },
        { name: 'Free', value: 36 }
    ];
</script>
