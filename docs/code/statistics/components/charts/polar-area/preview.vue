<template>
    <Preview>
        <FluxStatisticsChartPane
            icon="chart-pie"
            title="Revenue by segment"
            :aspect-ratio="1.4">
            <FluxStatisticsPolarAreaChart :slices="slices"/>
        </FluxStatisticsChartPane>
    </Preview>
</template>

<script
    setup
    lang="ts">
    import { FluxStatisticsChartPane, FluxStatisticsPolarAreaChart } from '@flux-ui/statistics';
    import type { FluxStatisticsChartPieSlice } from '@flux-ui/types';

    const slices: FluxStatisticsChartPieSlice[] = [
        { name: 'Retail', value: 44 },
        { name: 'B2B', value: 55 },
        { name: 'Marketplace', value: 13 },
        { name: 'Subscriptions', value: 33 },
        { name: 'Services', value: 22 }
    ];
</script>
