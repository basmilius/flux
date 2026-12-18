<template>
    <FluxPane :class="clsx($style.flowCardSurface, isActive && $style.isActive)">
        <FluxPaneHeader
            :class="$style.flowCardHeader"
            :title="effectiveTitle"
            :subtitle="subtitle">
            <template #before>
                <FluxFlowIcon
                    :color="effectiveColor"
                    :name="effectiveIcon"
                    :is-loading="isLoading"/>
            </template>

            <template
                v-if="$slots.header"
                #after>
                <slot name="header"/>
            </template>
        </FluxPaneHeader>

        <FluxPaneBody
            v-if="$slots.default"
            :class="$style.flowCardBody">
            <slot/>
        </FluxPaneBody>

        <FluxPaneFooter
            v-if="$slots.footer"
            :class="$style.flowCardFooter">
            <slot name="footer"/>
        </FluxPaneFooter>
    </FluxPane>
</template>

<script lang="ts">
    export const SLOTS = ['default', 'footer', 'header'] as const;
</script>

<script
    lang="ts"
    setup>
    import { FluxPane, FluxPaneBody, FluxPaneFooter, FluxPaneHeader } from '@flux-ui/components';
    import type { FluxColor, FluxIconName } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import { computed } from 'vue';
    import { useTranslate } from '~flux/flow/composable/private';
    import type { FluxFlowTranslation } from '~flux/flow/data';
    import FluxFlowIcon from './FluxFlowIcon.vue';
    import $style from '~flux/flow/css/component/FlowCard.module.scss';

    const props = defineProps<{
        readonly title?: string;
        readonly subtitle?: string;
        readonly label?: string;
        readonly icon?: FluxIconName;
        readonly color?: FluxColor;
        readonly isActive?: boolean;
        readonly isLoading?: boolean;
        readonly variant?: 'default' | 'trigger' | 'condition' | 'action';
    }>();

    defineSlots<{
        default(): any;
        footer(): any;
        header(): any;
    }>();

    const VARIANT_DEFAULTS: Record<'default' | 'trigger' | 'condition' | 'action', { color: FluxColor; icon: FluxIconName; label: FluxFlowTranslation; }> = {
        default: {color: 'gray', icon: 'circle-dot', label: 'flux.flow.step'},
        trigger: {color: 'info', icon: 'bolt', label: 'flux.flow.trigger'},
        condition: {color: 'warning', icon: 'code-branch', label: 'flux.flow.condition'},
        action: {color: 'primary', icon: 'play', label: 'flux.flow.action'}
    };

    const translate = useTranslate();

    const defaults = computed(() => VARIANT_DEFAULTS[props.variant ?? 'default']);
    const effectiveColor = computed<FluxColor>(() => props.color ?? defaults.value.color);
    const effectiveIcon = computed<FluxIconName>(() => props.icon ?? defaults.value.icon);

    // A bare <FluxFlowConditionCard/> still reads as "Condition".
    const effectiveTitle = computed<string>(() => props.title ?? props.label ?? translate(defaults.value.label));
</script>
