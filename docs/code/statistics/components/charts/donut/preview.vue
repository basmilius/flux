<template>
    <Preview>
        <FluxStatisticsChartPane
            icon="chart-pie"
            title="Traffic sources"
            :aspect-ratio="1.5">
            <FluxStatisticsDonutChart :slices="slices"/>

            <template #legend>
                <FluxStatisticsLegend/>
            </template>
        </FluxStatisticsChartPane>
    </Preview>
</template>

<script
    setup
    lang="ts">
    import { FluxStatisticsChartPane, FluxStatisticsDonutChart, FluxStatisticsLegend } from '@flux-ui/statistics';
    import type { FluxStatisticsChartPieSlice } from '@flux-ui/types';

    const slices: FluxStatisticsChartPieSlice[] = [
        { name: 'Organic', value: 44, color: 'primary' },
        { name: 'Direct', value: 28, color: '#10b981' },
        { name: 'Referral', value: 18, color: '#3b82f6' },
        { name: 'Social', value: 10, color: '#f59e0b' }
    ];
</script>
