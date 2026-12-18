<template>
    <div :class="$style.paneHeader">
        <slot name="before"/>

        <FluxIcon
            v-if="icon"
            :class="$style.paneHeaderIcon"
            :size="18"
            :name="icon"/>

        <div
            v-if="title || subtitle"
            :class="$style.paneHeaderCaption">
            <strong
                v-if="title"
                :id="titleId"
                :class="slots.titleEnd && $style.paneHeaderTitle">
                {{ title }}

                <slot name="titleEnd"/>
            </strong>

            <span v-if="subtitle">
                {{ subtitle }}
            </span>
        </div>

        <slot name="after"/>
    </div>
</template>

<script
    lang="ts"
    setup>
    import type { FluxIconName } from '@flux-ui/types';
    import { inject, useId, type VNode, watch } from 'vue';
    import { FluxDialogInjectionKey } from '~flux/components/util';
    import FluxIcon from './FluxIcon.vue';
    import $style from '~flux/components/css/component/Pane.module.scss';

    const {
        title
    } = defineProps<{
        readonly icon?: FluxIconName;
        readonly subtitle?: string;
        readonly title?: string;
    }>();

    const slots = defineSlots<{
        after(): VNode[];
        before(): VNode[];
        titleEnd?(): VNode[];
    }>();

    const dialog = inject(FluxDialogInjectionKey, null);
    const titleId = useId();

    // The first titled header in a dialog names it; a header nested deeper leaves it alone.
    watch(() => title, (title, _, onCleanup) => {
        if (!dialog || !title || dialog.labelledBy.value) {
            return;
        }

        dialog.labelledBy.value = titleId;

        onCleanup(() => {
            if (dialog.labelledBy.value === titleId) {
                dialog.labelledBy.value = undefined;
            }
        });
    }, {immediate: true});
</script>
