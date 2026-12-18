import type { FluxIconName, FluxStatisticsChartColor } from '@flux-ui/types';
import { type InjectionKey, onScopeDispose, ref, type Ref, shallowRef, watchEffect } from 'vue';

export interface ChartLegendItem {
    readonly color?: FluxStatisticsChartColor;
    readonly icon?: FluxIconName;
    readonly label: string;
    readonly seriesIndex?: number;
    readonly value?: string | number;
}

export interface ChartLegendContext {
    readonly items: Ref<readonly ChartLegendItem[]>;
    readonly hoveredIndex: Ref<number | null>;
}

export const FluxStatisticsChartLegendInjectionKey: InjectionKey<ChartLegendContext> = Symbol('flux-statistics-chart-legend');

export function createChartLegendContext(): ChartLegendContext {
    return {
        items: shallowRef<readonly ChartLegendItem[]>([]),
        hoveredIndex: ref<number | null>(null)
    };
}

export function useChartLegendItems(legendContext: ChartLegendContext | null, itemsGetter: () => readonly ChartLegendItem[]): void {
    if (!legendContext) {
        return;
    }

    let published: readonly ChartLegendItem[] | null = null;

    watchEffect(() => {
        published = itemsGetter();
        legendContext.items.value = published;
    });

    // Another chart may have taken over the legend in the meantime, its items must stay.
    onScopeDispose(() => {
        if (legendContext.items.value !== published) {
            return;
        }

        legendContext.items.value = [];
        legendContext.hoveredIndex.value = null;
    });
}
