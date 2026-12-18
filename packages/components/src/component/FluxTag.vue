<template>
    <FluxPressable
        :class="clsx(
            color === 'gray' && $style.tagGray,
            color === 'primary' && $style.tagPrimary,
            color === 'danger' && $style.tagDanger,
            color === 'info' && $style.tagInfo,
            color === 'success' && $style.tagSuccess,
            color === 'warning' && $style.tagWarning,
            isKeyboardShortcut && $style.tagKeyboardShortcut,
            size === 'small' && $style.isSmall,
            size === 'large' && $style.isLarge
        )"
        :component-type="type"
        :tabindex="tabindex"
        :href="href"
        :rel="rel"
        :target="target"
        :to="to"
        @click="$emit('click', $event)"
        @mouseenter="$emit('mouseenter', $event)"
        @mouseleave="$emit('mouseleave', $event)">
        <FluxSpinner
            v-if="isLoading"
            :class="$style.tagIcon"
            :size="iconSize"/>

        <span
            v-else-if="hasDot"
            :class="$style.tagDot"/>

        <FluxIcon
            v-else-if="icon"
            :class="$style.tagIcon"
            :name="icon"
            :size="iconSize"/>

        <span :class="$style.tagLabel">
            {{ label }}
        </span>

        <button
            v-if="type === 'none' && isDeletable"
            :class="$style.tagClose"
            type="button"
            :aria-label="translate('flux.delete')"
            @click.stop="onDeleteClick()">
            <FluxIcon name="xmark"/>
        </button>
    </FluxPressable>
</template>

<script
    lang="ts"
    setup>
    import type { FluxButtonEmits, FluxColor, FluxIconName, FluxPressableType, FluxSize, FluxTo } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import { computed } from 'vue';
    import { useTranslate } from '~flux/components/composable/private';
    import FluxIcon from './FluxIcon.vue';
    import FluxPressable from './FluxPressable.vue';
    import FluxSpinner from './FluxSpinner.vue';
    import $style from '~flux/components/css/component/Badge.module.scss';

    const emit = defineEmits<FluxButtonEmits & {
        delete: [];
    }>();

    const {
        color = 'gray',
        size = 'medium',
        type = 'none'
    } = defineProps<{
        readonly color?: FluxColor;
        readonly hasDot?: boolean;
        readonly icon?: FluxIconName;
        readonly isDeletable?: boolean;
        readonly isKeyboardShortcut?: boolean;
        readonly isLoading?: boolean;
        readonly label: string;
        readonly size?: FluxSize;
        readonly type?: FluxPressableType;
        readonly tabindex?: string | number;
        readonly href?: string;
        readonly rel?: string;
        readonly target?: string;
        readonly to?: FluxTo;
    }>();

    const ICON_SIZES = {
        small: 12,
        medium: 16,
        large: 18
    } as const;

    const translate = useTranslate();

    const iconSize = computed(() => ICON_SIZES[size]);

    function onDeleteClick(): void {
        emit('delete');
    }
</script>
