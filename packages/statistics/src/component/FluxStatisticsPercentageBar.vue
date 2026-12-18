<template>
    <div
        role="img"
        :aria-label="ariaLabel"
        :class="$style.statisticsPercentageBar">
        <div :class="clsx($style.statisticsPercentageBarTrack, hoveredIndex !== null && $style.isHoverActive)">
            <FluxTooltip
                v-for="(item, index) of normalizedItems"
                :key="index">
                <template #content>
                    <div :class="$style.statisticsPercentageBarTooltip">
                        <FluxIcon
                            v-if="item.icon"
                            :name="item.icon"
                            :size="16"/>

                        <span>{{ item.formatted ?? formatPercentage(item.share) }} {{ item.label }}</span>
                    </div>
                </template>

                <div
                    :class="clsx($style.statisticsPercentageBarSegment, hoveredIndex === index && $style.isHovered)"
                    :style="{
                        backgroundColor: resolveColor(item.color),
                        flexGrow: item.value
                    }"
                    @mouseenter="onSegmentEnter(index)"
                    @mouseleave="onSegmentLeave"/>
            </FluxTooltip>
        </div>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { formatPercentage } from '@basmilius/utils';
    import { FluxIcon, FluxTooltip } from '@flux-ui/components';
    import type { FluxStatisticsChartColor, FluxStatisticsPercentageBarItemObject } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import { computed, inject } from 'vue';
    import { type ChartLegendItem, FluxStatisticsChartLegendInjectionKey, useChartLegendItems } from '~flux/statistics/composable';
    import { resolveChartColor } from '~flux/statistics/util';
    import $style from '~flux/statistics/css/PercentageBar.module.scss';

    const props = defineProps<{
        readonly items: FluxStatisticsPercentageBarItemObject[];
    }>();

    const legendContext = inject(FluxStatisticsChartLegendInjectionKey, null);

    // Segments grow by their value, so a share is its part of the total: values do not have to add up to one.
    const total = computed(() => props.items.reduce((sum, item) => sum + Math.max(0, item.value), 0));

    const normalizedItems = computed(() =>
        props.items.map(item => ({
            ...item,
            share: total.value > 0 ? Math.max(0, item.value) / total.value : 0,
            value: Math.max(0, item.value)
        }))
    );

    const legendItems = computed<ChartLegendItem[]>(() =>
        props.items.map(item => ({
            color: resolveColor(item.color),
            icon: item.icon,
            label: item.label,
            value: item.formatted
        }))
    );

    const ariaLabel = computed(() =>
        normalizedItems.value.map(item => `${item.formatted ?? formatPercentage(item.share)} ${item.label}`).join(', ')
    );

    const hoveredIndex = computed<number | null>(() => legendContext?.hoveredIndex.value ?? null);

    useChartLegendItems(legendContext, () => legendItems.value);

    function resolveColor(color?: FluxStatisticsChartColor): FluxStatisticsChartColor | undefined {
        return resolveChartColor(color);
    }

    function onSegmentEnter(index: number): void {
        if (legendContext) {
            legendContext.hoveredIndex.value = index;
        }
    }

    function onSegmentLeave(): void {
        if (legendContext) {
            legendContext.hoveredIndex.value = null;
        }
    }
</script>
