# useFocusTrapLock

This composable function is used to manage focus locking for a component instance. The lock joins the stack when `isActive` becomes true and leaves it when it turns false, so the trap that opened last is the enabled one.

## Usage

```ts
import { useFocusTrapLock } from '@flux-ui/internals';

const isEnabled = useFocusTrapLock(() => isOpen.value);
```

## Type declarations

```ts
import type { MaybeRefOrGetter, Ref } from 'vue';

export declare function useFocusTrapLock(
    isActive: MaybeRefOrGetter<boolean> = true
): Ref<boolean>;
```
