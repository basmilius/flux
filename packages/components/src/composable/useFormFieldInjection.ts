import { computed, inject, type Ref, useAttrs, useId } from 'vue';
import { FluxFormFieldInjectionKey } from '~flux/components/data';

type UseFormFieldInjectionReturn = {
    readonly id: string;
    readonly describedBy: Readonly<Ref<string | undefined>>;
    readonly labelledBy: Readonly<Ref<string | undefined>>;
    readonly isInvalid: Readonly<Ref<boolean>>;
};

export default function (): UseFormFieldInjectionReturn {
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
    const labelledBy = computed(() => field?.isLabelledBy && !attrs['aria-label'] ? field.labelId : undefined);

    const isInvalid = computed(() => field?.isInvalid?.value ?? false);

    return {id, describedBy, labelledBy, isInvalid};
}
