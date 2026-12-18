<template>
    <component
        :is="isBareControl ? 'span' : 'label'"
        :class="clsx(
            $style.formRadio,
            disabled && $style.isDisabled,
            isReadonly && $style.isReadonly,
            (error || isInvalid) && $style.isInvalid
        )"
        :for="isBareControl ? undefined : id">
        <input
            ref="input"
            type="radio"
            :class="$style.formRadioNative"
            :id="id"
            :name="group.name"
            :checked="isChecked"
            :disabled="disabled"
            :aria-describedby="describedBy"
            :aria-disabled="disabled ? true : undefined"
            :aria-readonly="isReadonly ? true : undefined"
            :aria-invalid="error || isInvalid ? true : undefined"
            :aria-labelledby="label || $slots.default || $slots.label ? undefined : labelledBy"
            @change="onChange"
            @click="onClick">

        <span
            aria-hidden="true"
            :class="$style.formRadioElement"/>

        <span
            v-if="subLabel || $slots.label"
            :class="$style.formRadioText">
            <slot name="label">
                <span :class="$style.formRadioLabel">
                    <slot>{{ label }}</slot>
                </span>

                <span
                    v-if="subLabel"
                    :class="$style.formRadioSubLabel">
                    {{ subLabel }}
                </span>
            </slot>
        </span>

        <span
            v-else-if="label || $slots.default"
            :class="$style.formRadioLabel">
            <slot>{{ label }}</slot>
        </span>
    </component>
</template>

<script
    lang="ts"
    setup>
    import { clsx } from 'clsx';
    import { computed, inject, ref, toRef, unref, useId } from 'vue';
    import { useDisabled, useFormFieldInjection } from '~flux/components/composable';
    import { FluxFormRadioGroupInjectionKey, type FluxFormRadioGroupValue, FluxItemControlInjectionKey } from '~flux/components/data';
    import $style from '~flux/components/css/component/Form.module.scss';

    const modelValue = defineModel<FluxFormRadioGroupValue>();

    const {
        disabled: componentDisabled,
        name,
        value
    } = defineProps<{
        readonly value: FluxFormRadioGroupValue;
        readonly disabled?: boolean;
        readonly label?: string;
        readonly name?: string;
        readonly subLabel?: string;
    }>();

    defineSlots<{
        default(): any;
        label?(): any;
    }>();

    const generatedName = useId();

    // Without a group, radios that share a name and model form one group, also across
    // table rows where a group element cannot wrap them.
    const group = inject(FluxFormRadioGroupInjectionKey, null) ?? {
        get name() {
            return name ?? generatedName;
        },
        modelValue,
        disabled: ref(false),
        isReadonly: ref(false),
        error: ref<string | null | undefined>(undefined),
        select(selected: FluxFormRadioGroupValue) {
            modelValue.value = selected;
        }
    };
    const itemControl = inject(FluxItemControlInjectionKey, null);
    const {id, describedBy, isInvalid, labelledBy} = useFormFieldInjection();
    const disabled = useDisabled(toRef(() => componentDisabled || unref(group.disabled)));

    const isBareControl = computed(() => itemControl?.isControl.value ?? false);
    const isChecked = computed(() => unref(group.modelValue) === value);
    const isReadonly = computed(() => unref(group.isReadonly));
    const error = computed(() => unref(group.error));

    itemControl?.register(id);

    function onChange(): void {
        if (unref(isReadonly) || unref(disabled)) {
            return;
        }

        group.select(value);
    }

    function onClick(evt: MouseEvent): void {
        if (unref(isReadonly)) {
            evt.preventDefault();
        }
    }
</script>
