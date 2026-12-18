<template>
    <SelectBase
        v-model:searchQuery="modelSearch"
        :aria-invalid="error ? true : undefined"
        :class="clsx(
            isCondensed && $formStyle.isCondensed,
            isSecondary && $formStyle.isSecondary,
            error && $formStyle.isInvalid
        )"
        :auto-focus="autoFocus"
        :disabled="disabled"
        is-searchable
        :is-creatable="isCreatable"
        :is-loading="isLoading"
        :is-multiple="isMultiple"
        :is-readonly="isReadonly"
        :options="groups"
        :placeholder="placeholder"
        :selected="selected"
        @create="onCreate"
        @deselect="onDeselect"
        @select="onSelect"/>
</template>

<script
    lang="ts"
    setup>
    import type { FluxFormInputBaseProps, FluxFormSelectEntry, FluxFormSelectOption, FluxFormSelectValue } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import { computed, ref, toRef, unref } from 'vue';
    import { SelectBase } from '~flux/components/component/primitive';
    import { useDisabled } from '~flux/components/composable';
    import { useFormSelect } from '~flux/components/composable/private';
    import { isFluxFormSelectGroup, isFluxFormSelectOption } from '~flux/components/data';
    import $formStyle from '~flux/components/css/component/Form.module.scss';

    const modelSearch = defineModel<string>('searchQuery', {
        default: ''
    });

    const modelValue = defineModel<FluxFormSelectValue>({
        required: true
    });

    const {
        disabled: componentDisabled,
        isMultiple,
        options
    } = defineProps<Pick<FluxFormInputBaseProps, 'autoFocus' | 'disabled' | 'error' | 'isCondensed' | 'isLoading' | 'isReadonly' | 'isSecondary' | 'placeholder'> & {
        readonly isCreatable?: boolean;
        readonly isMultiple?: boolean;
        readonly options: FluxFormSelectEntry[];
    }>();

    const createdOptions = ref<FluxFormSelectOption[]>([]);

    const disabled = useDisabled(toRef(() => componentDisabled));

    const allOptions = computed<FluxFormSelectEntry[]>(() => {
        const seen = new Set<string | number | null>();

        return [...options, ...createdOptions.value].filter(option => {
            if (isFluxFormSelectGroup(option)) {
                return true;
            }

            if (seen.has(option.value)) {
                return false;
            }

            seen.add(option.value);

            return true;
        });
    });

    const {groups, selected, values} = useFormSelect(modelValue, () => isMultiple, allOptions, modelSearch);

    function onDeselect(id: string | number | null): void {
        if (isMultiple) {
            modelValue.value = unref(values).filter(value => value !== id);
        }

        createdOptions.value = createdOptions.value.filter(option => option.value !== id);
    }

    function onSelect(id: string | number | null): void {
        if (isMultiple) {
            modelValue.value = [...unref(values), id];
        } else {
            modelValue.value = id;
        }
    }

    function onCreate(query: string): void {
        const exists = unref(allOptions).some(option => isFluxFormSelectOption(option) && option.value === query);

        if (!exists) {
            createdOptions.value = [...createdOptions.value, {label: query, value: query}];
        }

        onSelect(query);
    }
</script>
