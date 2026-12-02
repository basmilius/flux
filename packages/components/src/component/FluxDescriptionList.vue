<template>
    <div :class="$style.descriptionList">
        <div
            v-if="title || slots.header"
            :class="$style.descriptionListHeader">
            <slot name="header">{{ title }}</slot>
        </div>

        <dl
            :class="clsx(
                $style.descriptionListItems,
                direction === 'horizontal' && $style.isHorizontal,
                isLabelSmall && $style.isLabelSmall,
                isAligned && $style.hasLabelWidth,
                isSeparated && direction === 'vertical' && $style.isSeparated
            )"
            :style="isAligned ? {'--label-width': typeof labelWidth === 'number' ? `${labelWidth}px` : labelWidth} : undefined">
            <slot/>
        </dl>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { clsx } from 'clsx';
    import { computed, type VNode } from 'vue';
    import $style from '~flux/components/css/component/DescriptionList.module.scss';

    const {
        direction = 'vertical',
        labelWidth
    } = defineProps<{
        readonly direction?: 'horizontal' | 'vertical';
        readonly isLabelSmall?: boolean;
        readonly isSeparated?: boolean;
        readonly labelWidth?: number | string;
        readonly title?: string;
    }>();

    const slots = defineSlots<{
        default(): VNode[];
        header(): VNode[];
    }>();

    const isAligned = computed(() => direction === 'vertical' && labelWidth !== undefined);
</script>
