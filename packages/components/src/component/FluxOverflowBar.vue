<template>
    <div
        v-bind="$attrs"
        ref="bar"
        :class="[
            direction === 'horizontal' && $style.overflowBarHorizontal,
            direction === 'vertical' && $style.overflowBarVertical,
            align === 'start' && $style.alignStart,
            align === 'center' && $style.alignCenter,
            align === 'end' && $style.alignEnd
        ]"
        :style="{
            gap: `${gap}px`
        }">
        <template
            v-for="(item, index) of items.slice(0, visibleItems)"
            :key="index">
            <FluxDynamicView :vnode="item"/>
        </template>

        <div
            v-if="slots.overflow"
            ref="overflow"
            :class="$style.overflowBarOverflow">
            <slot
                name="overflow"
                v-bind="{hasOverflow: hiddenItems.length > 0, items: hiddenItems}"/>
        </div>
    </div>

    <div
        ref="measurer"
        :class="$style.overflowBarMeasurer">
        <slot/>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { unwrapElement } from '@basmilius/common';
    import { animationFrameDebounce } from '@basmilius/utils';
    import { flattenVNodeTree } from '@flux-ui/internals';
    import type { FluxAlignment, FluxDirection } from '@flux-ui/types';
    import { computed, ref, unref, useTemplateRef, type VNode, watch } from 'vue';
    import FluxDynamicView from './FluxDynamicView.vue';
    import $style from '~flux/components/css/component/OverflowBar.module.scss';

    defineOptions({
        inheritAttrs: false
    });

    const {
        align = 'center',
        direction = 'horizontal',
        gap = 9
    } = defineProps<{
        readonly align?: FluxAlignment;
        readonly direction?: FluxDirection;
        readonly gap?: number;
    }>();

    const slots = defineSlots<{
        default?(): VNode[];
        overflow?(props: { hasOverflow: boolean; items: VNode[] }): VNode[];
    }>();

    const barRef = useTemplateRef('bar');
    const measurerRef = useTemplateRef('measurer');
    const overflowRef = useTemplateRef('overflow');

    const availableSize = ref(0);
    const itemSizes = ref<number[]>([]);
    const visibleItems = ref(0);

    const hiddenItems = computed(() => unref(items).slice(unref(visibleItems)));
    const items = computed(() => flattenVNodeTree(slots.default?.() ?? []));

    const reflow = animationFrameDebounce(() => {
        const bar = unref(barRef);
        const measurer = unref(measurerRef);
        const overflow = unwrapElement(overflowRef);

        if (!bar || !measurer) {
            return;
        }

        availableSize.value = direction === 'horizontal' ? bar.offsetWidth : bar.offsetHeight;
        itemSizes.value = Array.from(measurer.children)
            .filter(item => item instanceof HTMLElement)
            .map(item => {
                const {display} = getComputedStyle(item);

                const content = display === 'contents' ? item.firstElementChild : item;

                if (!(content instanceof HTMLElement)) {
                    return 0;
                }

                return direction === 'horizontal'
                    ? content.offsetWidth
                    : content.offsetHeight;
            });

        let size = 0;
        let visible = 0;

        if (overflow) {
            size += Array.from(overflow.children)
                .map(item => getComputedStyle(item).display === 'contents' ? item.children[0] : item)
                .filter(item => item instanceof HTMLElement)
                .map(item => direction === 'horizontal' ? item.offsetWidth : item.offsetHeight)
                .reduce((acc, curr, index) => acc + curr + (index === 0 ? 0 : gap), 0);
        }

        for (let i = 0; i < itemSizes.value.length; i++) {
            const newSize = size + itemSizes.value[i] + (size === 0 ? 0 : gap);

            if (newSize > availableSize.value) {
                break;
            }

            visible++;
            size = newSize;
        }

        visibleItems.value = visible;
    });

    watch([barRef, measurerRef], async ([bar, measurer], _, onCleanup) => {
        if (!bar || !measurer) {
            return;
        }

        const observer = new ResizeObserver(reflow);
        observer.observe(bar);
        observer.observe(measurer);
        observer.observe(document.documentElement); // observe font-size changes.

        onCleanup(() => {
            observer.disconnect();
        });
    }, {immediate: true});

    watch([items, () => gap, () => direction], reflow);
</script>
