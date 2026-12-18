# wrapFocus

Moves focus back into a container element. When the target element comes after the container, focus goes to the first focusable child, otherwise to the last one.

## Usage

```ts
import { wrapFocus } from '@flux-ui/internals';

// Wrap focus within a container
wrapFocus(containerElement, targetElement);

// Force focus to the first focusable element
wrapFocus(containerElement, targetElement, true);
```

## Type declarations

```ts
declare function wrapFocus(
    elm: HTMLElement,
    targetElm: Element,
    forceFirst?: boolean
): void;
```

## Used by

- [useFocusTrap](../composables/useFocusTrap)
