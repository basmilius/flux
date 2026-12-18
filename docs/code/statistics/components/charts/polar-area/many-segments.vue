<template>
    <FluxStatisticsChartPane
        icon="chart-pie"
        title="Country distribution"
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
        { name: 'NL', value: 42 },
        { name: 'DE', value: 28 },
        { name: 'BE', value: 22 },
        { name: 'FR', value: 18 },
        { name: 'UK', value: 14 },
        { name: 'ES', value: 11 },
        { name: 'IT', value: 9 },
        { name: 'PL', value: 7 },
        { name: 'SE', value: 5 },
        { name: 'DK', value: 3 }
    ];
</script>
