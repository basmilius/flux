<template>
    <textarea
        v-model="modelValue"
        ref="input"
        :class="clsx(
            disabled ? $style.formTextAreaDisabled : $style.formTextAreaEnabled,
            isCondensed && $style.isCondensed,
            isSecondary && $style.isSecondary,
            (error || isInvalid) && $style.isInvalid
        )"
        :id="id"
        :name="name"
        :autocomplete="autoComplete"
        :autofocus="autoFocus"
        :disabled="disabled"
        :readonly="isReadonly"
        :maxlength="maxLength"
        :placeholder="placeholder"
        :style="{
            '--rows': rows
        }"
        :aria-describedby="describedBy"
        :aria-disabled="disabled ? true : undefined"
        :aria-readonly="isReadonly || undefined"
        :aria-invalid="error || isInvalid ? true : undefined"
        :aria-labelledby="labelledBy"
        @blur="emit('blur')"
        @focus="emit('focus')"/>
</template>

<script
    lang="ts"
    setup>
    import { unwrapElement } from '@basmilius/common';
    import type { FluxAutoCompleteType, FluxFormInputBaseProps } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import { toRef, useTemplateRef } from 'vue';
    import { useDisabled, useFormFieldInjection } from '~flux/components/composable';
    import $style from '~flux/components/css/component/Form.module.scss';

    const emit = defineEmits<{
        blur: [];
        focus: [];
    }>();

    const modelValue = defineModel<string>({
        default: ''
    });

    const {
        autoFocus = false,
        disabled: componentDisabled,
        rows = 3
    } = defineProps<FluxFormInputBaseProps & {
        readonly autoComplete?: FluxAutoCompleteType;
        readonly maxLength?: number;
        readonly rows?: number;
    }>();

    const inputRef = useTemplateRef<HTMLTextAreaElement>('input');

    const disabled = useDisabled(toRef(() => componentDisabled));
    const {id, describedBy, isInvalid, labelledBy} = useFormFieldInjection();

    function blur(): void {
        unwrapElement(inputRef)?.blur();
    }

    function focus(): void {
        unwrapElement(inputRef)?.focus();
    }

    defineExpose({
        blur,
        focus
    });
</script>
