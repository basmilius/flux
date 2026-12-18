<template>
    <FluxButton
        :="{disabled, isActive, isLoading, isSubmit, label, tabindex, href, rel, target, to, type}"
        :css-class="$style.action"
        :css-class-active="$style.isActive"
        :css-class-icon="$style.actionIcon"
        :css-class-label="$style.actionLabel"
        :class="isDestructive && $style.isDestructive"
        :icon-leading="icon"
        :aria-description="isDestructive ? translate('flux.destructiveAction') : undefined"
        @click="$emit('click', $event)"
        @mouseenter="$emit('mouseenter', $event)"
        @mouseleave="$emit('mouseleave', $event)"/>
</template>

<script
    lang="ts"
    setup>
    import type { FluxButtonEmits, FluxButtonProps, FluxIconName } from '@flux-ui/types';
    import { useTranslate } from '~flux/components/composable/private';
    import FluxButton from './FluxButton.vue';
    import $style from '~flux/components/css/component/Action.module.scss';

    defineEmits<FluxButtonEmits>();

    defineProps<Omit<FluxButtonProps, 'iconLeading' | 'iconTrailing' | 'isFilled' | 'size'> & {
        readonly icon?: FluxIconName;
        readonly isDestructive?: boolean;
    }>();

    const translate = useTranslate();
</script>
