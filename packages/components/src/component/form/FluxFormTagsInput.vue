<template>
    <Anchor
        ref="anchor"
        :class="clsx(
            disabled ? $style.formTagsInputDisabled : $style.formTagsInputEnabled,
            isCondensed && $style.isCondensed,
            isSecondary && $style.isSecondary,
            (error || isInvalid) && $style.isInvalid
        )"
        role="group"
        tag-name="div"
        @click="focusInput">
        <FluxTag
            v-for="(tag, index) of modelValue"
            :key="`${tag}-${index}`"
            :color="tagColor"
            :has-dot="!!tagColor"
            :label="tag"
            :is-deletable="!disabled && !isReadonly"
            @delete="removeAt(index)"/>

        <input
            ref="input"
            v-model="query"
            :class="$style.formTagsInputField"
            :id="id"
            :name="name"
            autocomplete="off"
            :disabled="disabled"
            :placeholder="modelValue.length === 0 ? placeholder : undefined"
            :readonly="isReadonly"
            role="combobox"
            type="text"
            :aria-activedescendant="isOpen && highlightedIndex >= 0 ? optionId(highlightedIndex) : undefined"
            :aria-controls="isOpen ? popupId : undefined"
            :aria-describedby="describedBy"
            :aria-expanded="isOpen"
            aria-haspopup="menu"
            :aria-invalid="error || isInvalid ? true : undefined"
            :aria-labelledby="labelledBy"
            @input="onInput"
            @keydown="onKeyDown"
            @paste="onPaste">
    </Anchor>

    <Teleport
        :key="teleport.key"
        :to="teleport.to">
        <FluxFadeTransition>
            <AnchorPopup
                v-if="isOpen && filteredSuggestions.length > 0"
                ref="popup"
                :id="popupId"
                :class="$style.formTagsInputPopup"
                :anchor="anchorRef"
                direction="vertical"
                :margin="6"
                use-anchor-width>
                <FluxMenu is-persistent>
                    <FluxMenuItem
                        v-for="(suggestion, index) of filteredSuggestions"
                        :key="suggestion.value ?? index"
                        :id="optionId(index)"
                        :icon-leading="suggestion.icon"
                        :is-highlighted="highlightedIndex === index"
                        :label="suggestion.label"
                        type="button"
                        @click="addSuggestion(suggestion)"/>
                </FluxMenu>
            </AnchorPopup>
        </FluxFadeTransition>
    </Teleport>
</template>

<script
    lang="ts"
    setup>
    import { useClickOutside } from '@basmilius/common';
    import type { FluxColor, FluxFormInputBaseProps, FluxFormSelectOption } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import { type ComponentPublicInstance, computed, nextTick, ref, toRef, useId, useTemplateRef } from 'vue';
    import { Anchor, AnchorPopup } from '~flux/components/component/primitive';
    import { useDisabled, useFormFieldInjection } from '~flux/components/composable';
    import { useTeleportTarget } from '~flux/components/composable/private';
    import { FluxFadeTransition } from '~flux/components/transition';
    import FluxTag from '../FluxTag.vue';
    import FluxMenu from '../menu/FluxMenu.vue';
    import FluxMenuItem from '../menu/FluxMenuItem.vue';
    import $style from '~flux/components/css/component/Form.module.scss';

    const emit = defineEmits<{
        add: [string];
        remove: [string];
    }>();

    const modelValue = defineModel<string[]>({
        default: () => []
    });

    const query = defineModel<string>('searchQuery', {
        default: ''
    });

    const {
        delimiters = ['Enter', ','],
        disabled: componentDisabled,
        isDuplicatesAllowed,
        isReadonly,
        max,
        suggestions,
        tagColor,
        validate
    } = defineProps<Pick<FluxFormInputBaseProps, 'disabled' | 'error' | 'isCondensed' | 'isReadonly' | 'isSecondary' | 'name' | 'placeholder'> & {
        readonly delimiters?: string[];
        readonly isDuplicatesAllowed?: boolean;
        readonly max?: number;
        readonly suggestions?: FluxFormSelectOption[];
        readonly tagColor?: FluxColor;
        readonly validate?: (value: string) => boolean;
    }>();

    const anchorRef = useTemplateRef<ComponentPublicInstance>('anchor');
    const popupRef = useTemplateRef<ComponentPublicInstance>('popup');
    const inputElementRef = useTemplateRef<HTMLInputElement>('input');

    const isOpen = ref(false);
    const highlightedIndex = ref(-1);

    const disabled = useDisabled(toRef(() => componentDisabled));
    const {id, describedBy, isInvalid, labelledBy} = useFormFieldInjection();
    const popupId = useId();
    const teleport = useTeleportTarget(anchorRef, isOpen);

    if (typeof window !== 'undefined') {
        useClickOutside([anchorRef, popupRef], isOpen, () => isOpen.value = false);
    }

    const isMaxReached = computed(() => max !== undefined && modelValue.value.length >= max);

    const filteredSuggestions = computed(() => {
        if (!suggestions) {
            return [];
        }

        const search = query.value.trim().toLowerCase();

        return suggestions.filter(suggestion =>
            !modelValue.value.includes(suggestion.label) &&
            !(suggestion.value != null && modelValue.value.includes(String(suggestion.value))) &&
            (search === '' || suggestion.label.toLowerCase().includes(search)));
    });

    function optionId(index: number): string {
        return `${popupId}-option-${index}`;
    }

    function focusInput(): void {
        inputElementRef.value?.focus();
    }

    function addTag(rawValue: string): void {
        const value = rawValue.trim();

        if (value === '' || isMaxReached.value) {
            return;
        }

        if (!isDuplicatesAllowed && modelValue.value.includes(value)) {
            query.value = '';
            return;
        }

        addTags([value]);
    }

    // Writes the model once, because it only holds the new value after the parent has rendered.
    function addTags(values: readonly string[]): void {
        const tags = [...modelValue.value];
        const added: string[] = [];

        for (const value of values) {
            if (max !== undefined && tags.length >= max) {
                break;
            }

            if ((!isDuplicatesAllowed && tags.includes(value)) || (validate && !validate(value))) {
                continue;
            }

            tags.push(value);
            added.push(value);
        }

        if (added.length === 0) {
            return;
        }

        modelValue.value = tags;
        added.forEach(value => emit('add', value));

        query.value = '';
        highlightedIndex.value = -1;
        isOpen.value = false;
    }

    function removeAt(index: number): void {
        if (disabled.value || isReadonly) {
            return;
        }

        const removed = modelValue.value[index];
        modelValue.value = modelValue.value.filter((_, i) => i !== index);
        emit('remove', removed);
    }

    function addSuggestion(suggestion: FluxFormSelectOption): void {
        addTag(suggestion.value != null ? String(suggestion.value) : suggestion.label);
        nextTick(() => focusInput());
    }

    function onInput(): void {
        isOpen.value = query.value.trim() !== '' && filteredSuggestions.value.length > 0;
        highlightedIndex.value = -1;
    }

    function onKeyDown(evt: KeyboardEvent): void {
        if (evt.key === 'Escape' && isOpen.value) {
            evt.preventDefault();
            isOpen.value = false;
            return;
        }

        if (isOpen.value && (evt.key === 'ArrowDown' || evt.key === 'ArrowUp')) {
            evt.preventDefault();

            const count = filteredSuggestions.value.length;

            if (count === 0) {
                return;
            }

            highlightedIndex.value = evt.key === 'ArrowDown'
                ? (highlightedIndex.value + 1) % count
                : highlightedIndex.value <= 0 ? count - 1 : highlightedIndex.value - 1;

            return;
        }

        if (evt.key === 'Enter') {
            if (isOpen.value && highlightedIndex.value >= 0) {
                evt.preventDefault();
                addSuggestion(filteredSuggestions.value[highlightedIndex.value]);
                return;
            }

            if (delimiters.includes('Enter')) {
                evt.preventDefault();
                addTag(query.value);
            }

            return;
        }

        if (evt.key.length === 1 && delimiters.includes(evt.key)) {
            evt.preventDefault();
            addTag(query.value);
            return;
        }

        if (evt.key === 'Backspace' && query.value === '' && modelValue.value.length > 0) {
            removeAt(modelValue.value.length - 1);
        }
    }

    function onPaste(evt: ClipboardEvent): void {
        if (!evt.clipboardData || isReadonly) {
            return;
        }

        const separators = [...delimiters.filter(delimiter => delimiter !== 'Enter'), '\n'];
        const text = evt.clipboardData.getData('text');

        let parts = [text];

        for (const separator of separators) {
            parts = parts.flatMap(part => part.split(separator));
        }

        parts = parts.map(part => part.trim()).filter(part => part !== '');

        if (parts.length <= 1) {
            return;
        }

        evt.preventDefault();
        addTags(parts);
    }
</script>
