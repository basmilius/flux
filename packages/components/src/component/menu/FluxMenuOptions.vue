<template>
    <FluxMenuGroup :is-horizontal="isHorizontal">
        <template
            v-for="(item, index) in items"
            :key="identityOf(item, index)">
            <component :is="item"/>
        </template>
    </FluxMenuGroup>
</template>

<script
    lang="ts"
    setup>
    import { flattenVNodeTree } from '@flux-ui/internals';
    import { cloneVNode, computed, unref, type VNode } from 'vue';
    import FluxMenuGroup from './FluxMenuGroup.vue';

    const modelValue = defineModel<string | number>({
        required: true
    });

    const {
        isPersistent = true,
        mode = 'highlight'
    } = defineProps<{
        readonly isHorizontal?: boolean;
        readonly isPersistent?: boolean;
        readonly mode?: 'highlight' | 'select';
    }>();

    const slots = defineSlots<{
        default(): VNode[];
    }>();

    // Sets isPersistent per item, because a cloned vnode does not resolve a provide from this component.
    const items = computed(() => flattenVNodeTree(slots.default())
        .map((item: VNode, index: number) => {
            const identity = identityOf(item, index);

            return cloneVNode(item, {
                isHighlighted: mode === 'highlight' && unref(modelValue) === identity,
                isPersistent,
                isSelectable: mode === 'select',
                isSelected: mode === 'select' && unref(modelValue) === identity,
                onClick: () => modelValue.value = identity
            });
        }));

    function identityOf(item: VNode, index: number): string | number {
        const key = item.key;

        return typeof key === 'string' || typeof key === 'number' ? key : index;
    }
</script>
