# useFocusTrap

This composable traps focus within a container.

## Usage

```ts
import { useFocusTrap } from '@flux-ui/internals';
import { useTemplateRef } from 'vue';

const element = useTemplateRef('element');

useFocusTrap(element);
```

## Type declarations

```ts
import type { TemplateRef } from '@flux-ui/internals';
import type { MaybeRefOrGetter, Ref } from 'vue';

export declare function useFocusTrap(
    containerRef: TemplateRef<HTMLElement>,
    options: UseFocusTrapOptions = {}
): void;

type UseFocusTrapOptions = {
    attachTo?: HTMLElement | Document;
    disable?: Ref<boolean>;
    disableReturn?: Ref<boolean>;
    isOpen?: MaybeRefOrGetter<boolean>;
};
```

Only the trap that opened last is active. A trap opens when its container appears, unless you pass `isOpen`. Pass it when two traps can open in the same tick, because their containers then appear in no fixed order.

## Used by

- [Command palette](../../components/command-palette)
- [Context menu](../../components/context-menu)
- [Overlay](../../components/overlay)
- [Sheet](../../components/sheet)
- [Slide-over](../../components/slide-over)
- [Tour](../../components/tour)
