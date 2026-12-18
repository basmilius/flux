<template>
    <slot v-bind="{buttons, filters, menuItems, clear, reset}"/>
</template>

<script
    lang="ts"
    setup>
    import { flattenVNodeTree, getComponentName, getComponentProps } from '@flux-ui/internals';
    import type { FluxFilterDefinition, FluxFilterState, FluxFilterValue } from '@flux-ui/types';
    import { computed, provide, unref, type VNode, watch } from 'vue';
    import { useTranslate } from '~flux/components/composable/private';
    import { FluxFilterInjectionKey } from '~flux/components/data';
    import type { FluxFilterDefinitionFactory } from '~flux/components/util';

    const emit = defineEmits<{
        back: [];
        clear: [string];
        reset: [string];
    }>();

    const modelValue = defineModel<FluxFilterState>({
        required: true
    });

    const slots = defineSlots<{
        default(props: {
            readonly buttons: Record<string, FluxFilterDefinition>;
            readonly filters: Record<string, VNode>;
            readonly menuItems: (FluxFilterDefinition | VNode)[][];
            clear(name: string): void;
            reset(name: string): void;
        }): VNode[];

        filters(): VNode[];
    }>();

    const translate = useTranslate();

    // Loaded options outlive the filter panels, so reopening a filter shows them right away.
    const cache = new Map<string, unknown>();

    const flattenedFilters = computed(() => flattenVNodeTree(slots.filters?.() ?? []));

    const buttons = computed(() => {
        const result: Record<string, FluxFilterDefinition> = {};
        const items = unref(flattenedFilters);

        for (const item of items) {
            const definition = resolveDefinition(item);

            if (!definition) {
                continue;
            }

            result[definition.name] = definition;
        }

        return result;
    });

    const filters = computed<Record<string, VNode>>(() => {
        const result: { [key: string]: VNode; } = {};
        const items = unref(flattenedFilters);

        for (const item of items) {
            const definition = resolveDefinition(item);

            if (!definition) {
                continue;
            }

            result[definition.name] = item;
        }

        return result;
    });

    const menuItems = computed<(FluxFilterDefinition | VNode)[][]>(() => {
        const result: (FluxFilterDefinition | VNode)[][] = [[]];
        const items = unref(flattenedFilters);

        for (const item of items) {
            if (getComponentName(item) === 'FluxSeparator') {
                result.push([]);
                continue;
            }

            const definition = resolveDefinition(item);

            if (definition) {
                result[result.length - 1].push(definition);
                continue;
            }

            result[result.length - 1].push(item);
        }

        return result.filter(group => group.length > 0);
    });

    watch(buttons, definitions => {
        const state = unref(modelValue);
        const defaults: FluxFilterState = {};

        for (const definition of Object.values(definitions)) {
            if (definition.defaultValue !== undefined && state[definition.name] === undefined) {
                defaults[definition.name] = definition.defaultValue as FluxFilterValue;
            }
        }

        if (Object.keys(defaults).length > 0) {
            modelValue.value = {...state, ...defaults};
        }
    }, {immediate: true});

    function resolveDefinition(vnode: VNode): FluxFilterDefinition | null {
        const factory = (vnode.type as { __filterDefinitionFactory?: FluxFilterDefinitionFactory })?.__filterDefinitionFactory;

        return typeof factory === 'function' ? factory(getComponentProps(vnode), {translate}) : null;
    }

    function back(): void {
        emit('back');
    }

    function clear(name: string): void {
        const definition = unref(buttons)[name];

        back();
        removeValue(name);
        definition?.onClear?.();
        emit('clear', name);
    }

    function reset(name: string): void {
        const definition = unref(buttons)[name];

        back();

        if (definition?.defaultValue !== undefined) {
            const defaultValue = definition.defaultValue as FluxFilterValue;

            modelValue.value = {...unref(modelValue), [name]: defaultValue};
            definition.onChange?.(defaultValue);
        } else {
            removeValue(name);
            definition?.onClear?.();
        }

        emit('reset', name);
    }

    function getDefinition(name: string): FluxFilterDefinition | undefined {
        return unref(buttons)[name];
    }

    function getValue(name: string): FluxFilterValue | undefined {
        if (!hasValue(name)) {
            return undefined;
        }

        return unref(modelValue)[name] as FluxFilterValue;
    }

    function hasValue(name: string): boolean {
        const value = unref(modelValue)[name];

        return value !== null && value !== undefined;
    }

    function removeValue(name: string): void {
        const {[name]: _, ...state} = unref(modelValue);

        modelValue.value = state;
    }

    function setValue(name: string, value: FluxFilterValue): void {
        modelValue.value = {...unref(modelValue), [name]: value};
        unref(buttons)[name]?.onChange?.(value);
    }

    provide(FluxFilterInjectionKey, {
        cache,
        state: modelValue,
        back,
        clear,
        getDefinition,
        getValue,
        hasValue,
        reset,
        setValue
    });
</script>
