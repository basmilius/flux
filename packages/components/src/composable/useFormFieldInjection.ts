import { computed, inject, type Ref, useAttrs, useId } from 'vue';
import { FluxFormFieldInjectionKey } from '~flux/components/data';

type UseFormFieldInjectionReturn = {
    readonly id: string;
    readonly describedBy: Readonly<Ref<string | undefined>>;
    readonly labelledBy: Readonly<Ref<string | undefined>>;
    readonly isInvalid: Readonly<Ref<boolean>>;
};

type UseFormFieldInjectionOptions = {
    // A div with a role or a fieldset is not reached by <label for>, so it needs aria-labelledby.
    readonly isLabelable?: boolean;
};

export default function ({isLabelable = true}: UseFormFieldInjectionOptions = {}): UseFormFieldInjectionReturn {
    const attrs = useAttrs();
    const field = inject(FluxFormFieldInjectionKey, null);

    const id = field?.registerControl
        ? field.registerControl()
        : field?.id ?? useId();

    const describedBy = computed(() => {
        const ids = [field?.errorId?.value, field?.hintId?.value].filter(Boolean);

        return ids.length > 0 ? ids.join(' ') : undefined;
    });

    // An aria-label of the control itself names it better than its column header.
    const labelledBy = computed(() => (field?.isLabelledBy || !isLabelable) && !attrs['aria-label'] && !attrs['aria-labelledby'] ? field?.labelId : undefined);

    const isInvalid = computed(() => field?.isInvalid?.value ?? false);

    return {id, describedBy, labelledBy, isInvalid};
}
