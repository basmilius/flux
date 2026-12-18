<template>
    <div
        data-kanban-swimlane
        role="group"
        :aria-roledescription="translate('flux.kanbanSwimlane')"
        :aria-label="label"
        :data-kanban-swimlane-collapsed="isExpanded ? undefined : ''"
        :class="clsx(
            color === 'gray' && $style.kanbanSwimlaneGray,
            color === 'primary' && $style.kanbanSwimlanePrimary,
            color === 'danger' && $style.kanbanSwimlaneDanger,
            color === 'info' && $style.kanbanSwimlaneInfo,
            color === 'success' && $style.kanbanSwimlaneSuccess,
            color === 'warning' && $style.kanbanSwimlaneWarning,
            !isExpanded && $style.isCollapsed
        )">
        <header :class="$style.kanbanSwimlaneHeader">
            <div :class="$style.kanbanSwimlaneCaption">
                <button
                    :class="$style.kanbanSwimlaneToggle"
                    type="button"
                    :aria-expanded="isExpanded"
                    :aria-label="toggleLabel"
                    @click="isExpanded = !isExpanded">
                    <FluxIcon
                        :class="clsx($style.kanbanSwimlaneChevron, isExpanded && $style.isExpanded)"
                        name="angle-right"
                        :size="16"/>

                    <span :class="$style.kanbanSwimlaneLabel">{{ label }}</span>
                </button>

                <FluxBadge
                    v-if="count != null"
                    :color="color"
                    :label="String(count)"/>
            </div>
        </header>

        <slot/>
    </div>
</template>

<script
    lang="ts"
    setup>
    import type { FluxColor } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import { computed, provide, toRef, useId } from 'vue';
    import { useTranslate } from '~flux/components/composable/private';
    import { FluxKanbanSwimlaneInjectionKey } from '~flux/components/data';
    import FluxBadge from './FluxBadge.vue';
    import FluxIcon from './FluxIcon.vue';
    import $style from '~flux/components/css/component/Kanban.module.scss';

    const isExpanded = defineModel<boolean>('isExpanded', {
        default: true
    });

    const {
        color = 'gray',
        label,
        swimlaneId
    } = defineProps<{
        readonly color?: FluxColor;
        readonly count?: number;
        readonly label: string;
        readonly swimlaneId?: string | number;
    }>();

    defineSlots<{
        default?(): any;
    }>();

    const translate = useTranslate();

    const fallbackId = useId();

    const toggleLabel = computed(() => isExpanded.value ? translate('flux.collapseGroup') : translate('flux.expandGroup'));

    provide(FluxKanbanSwimlaneInjectionKey, {
        swimlaneId: toRef(() => swimlaneId ?? fallbackId)
    });
</script>
