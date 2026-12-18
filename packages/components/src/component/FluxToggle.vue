<template>
    <component
        :is="isBareControl ? 'span' : 'label'"
        :class="clsx(
            $style.formToggle,
            modelValue && $style.isChecked,
            disabled && $style.isDisabled,
            isReadonly && $style.isReadonly,
            (error || isInvalid) && $style.isInvalid
        )"
        :for="isBareControl ? undefined : id">
        <FluxIcon
            v-if="iconOff"
            :class="$style.formToggleIconOff"
            :name="iconOff"
            :size="12"/>

        <FluxIcon
            v-if="iconOn"
            :class="$style.formToggleIconOn"
            :name="iconOn"
            :size="12"/>

        <input
            :class="$style.formToggleInput"
            :id="id"
            :disabled="disabled"
            :readonly="isReadonly"
            type="checkbox"
            :checked="modelValue"
            role="switch"
            :aria-checked="modelValue"
            :aria-describedby="describedBy"
            :aria-disabled="disabled ? true : undefined"
            :aria-invalid="error || isInvalid ? true : undefined"
            :aria-labelledby="labelledBy"
            :aria-readonly="isReadonly ? true : undefined"
            @click="onClick"
            @input="toggle"/>
    </component>
</template>

<script
    lang="ts"
    setup>
    import type { FluxFormInputBaseProps, FluxIconName } from '@flux-ui/types';
    import { clsx } from 'clsx';
    import { computed, inject, toRef } from 'vue';
    import { useDisabled, useFormFieldInjection } from '~flux/components/composable';
    import { FluxItemControlInjectionKey } from '~flux/components/data';
    import FluxIcon from './FluxIcon.vue';
    import $style from '~flux/components/css/component/Form.module.scss';

    const modelValue = defineModel<boolean>({
        default: false
    });

    const {
        disabled: componentDisabled,
        isReadonly
    } = defineProps<Pick<FluxFormInputBaseProps, 'disabled' | 'error' | 'isReadonly'> & {
        readonly iconOff?: FluxIconName;
        readonly iconOn?: FluxIconName;
    }>();

    const itemControl = inject(FluxItemControlInjectionKey, null);
    const disabled = useDisabled(toRef(() => componentDisabled));
    const {id, describedBy, isInvalid, labelledBy} = useFormFieldInjection();

    const isBareControl = computed(() => itemControl?.isControl.value ?? false);

    itemControl?.register(id);

    function onClick(evt: MouseEvent): void {
        if (isReadonly) {
            evt.preventDefault();
        }
    }

    function toggle(evt: Event): void {
        if (isReadonly) {
            return;
        }

        modelValue.value = (evt.target as HTMLInputElement).checked;
    }
</script>
