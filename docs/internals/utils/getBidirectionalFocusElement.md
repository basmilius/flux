# getBidirectionalFocusElement

Returns the focusable element closest to the current one in the given direction. Without one in that direction it falls back to the previous or next element in document order.

## Usage

```ts
import { getBidirectionalFocusElement } from '@flux-ui/internals';

const container = document.querySelector('#container');
const newFocusElement = getBidirectionalFocusElement(container, document.activeElement, 'down');
```

Pass a selector as `ignore` to leave a subtree out of the navigation.

## Type declarations

```ts
export declare function getBidirectionalFocusElement(
    container: HTMLElement,
    currentElement: HTMLElement,
    direction: 'up' | 'down' | 'left' | 'right',
    ignore?: string
): HTMLElement | null;
```
