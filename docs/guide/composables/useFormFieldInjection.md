# useFormFieldInjection

This composable provides access to the [Form field](../../components/form/field/) context. It supplies the ID that pairs a control with its label, and the values for the ARIA attributes that tie the control to the label, hint and error of the field. Outside a form field it still returns a unique ID.

## Usage

```ts
import { useFormFieldInjection } from '@flux-ui/components';

const { id, describedBy, isInvalid, labelledBy } = useFormFieldInjection();
```

Bind `id` to the control, `describedBy` to `aria-describedby`, `labelledBy` to `aria-labelledby` and `isInvalid` to `aria-invalid`.

A `<label for>` only reaches native form controls. Pass `isLabelable: false` when the control is another element, such as a `div` with a `role`, so that `labelledBy` holds the ID of the label. It stays `undefined` when the component has its own `aria-label` or `aria-labelledby`.

```ts
const { describedBy, labelledBy } = useFormFieldInjection({ isLabelable: false });
```

## Type declarations

```ts
import type { Ref } from 'vue';

declare function useFormFieldInjection(options?: UseFormFieldInjectionOptions): UseFormFieldInjectionReturn;

type UseFormFieldInjectionOptions = {
    readonly isLabelable?: boolean; // default: true
};

type UseFormFieldInjectionReturn = {
    readonly id: string;
    readonly describedBy: Readonly<Ref<string | undefined>>;
    readonly labelledBy: Readonly<Ref<string | undefined>>;
    readonly isInvalid: Readonly<Ref<boolean>>;
};
```

## Used by

- [Form](../../components/form/)
    - [Input](../../components/form/input/)
    - [Select](../../components/form/select/)
    - [Text area](../../components/form/text-area)
