<template>
    <span
        aria-hidden="true"
        style="display: none"/>
</template>

<script
    lang="ts"
    setup>
    import type { DateTime } from 'luxon';
    import { computed, getCurrentInstance, onBeforeUnmount, onMounted, useId, type VNode, watch } from 'vue';
    import { useCalendarInjection } from '~flux/components/composable';

    const emit = defineEmits<{
        click: [MouseEvent];
    }>();

    const props = defineProps<{
        readonly date: DateTime;
        readonly id?: string | number;
        readonly duration?: number;
        readonly isAllDay?: boolean;
    }>();

    const slots = defineSlots<{
        default(): VNode[];
    }>();

    const dragContext = useCalendarInjection();
    const instance = getCurrentInstance();
    const fallbackId = useId();
    const itemId = computed(() => props.id ?? fallbackId);
    const isClickable = computed(() => !!instance?.vnode?.props?.onClick);

    watch(itemId, (newId, oldId) => {
        if (!dragContext) {
            return;
        }

        dragContext.unregisterItem(oldId);
        dragContext.registerItem(newId, buildData());
    });

    watch(
        () => [props.date, props.duration, props.isAllDay, isClickable.value],
        () => {
            dragContext?.registerItem(itemId.value, buildData());
        }
    );

    onMounted(() => {
        dragContext?.registerItem(itemId.value, buildData());
    });

    onBeforeUnmount(() => {
        dragContext?.unregisterItem(itemId.value);
    });

    function buildData() {
        return {
            id: itemId.value,
            date: props.date,
            duration: props.duration,
            allDay: props.isAllDay ?? false,
            isClickable: isClickable.value,
            renderContent: () => slots.default?.() ?? [],
            handleClick: (evt: MouseEvent) => emit('click', evt)
        };
    }
</script>
