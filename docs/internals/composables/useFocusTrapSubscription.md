# useFocusTrapSubscription

This composable calls a listener whenever the stack of focus traps changes, for as long as the component is mounted. The listener also runs once on mount.

## Usage

```ts
import { useFocusTrapSubscription } from '@flux-ui/internals';

useFocusTrapSubscription(() => {
    console.log('Focus trap changed!');
});
```

## Type declarations

```ts
export declare function useFocusTrapSubscription(
    listener: FocusTrapListener
): void;

interface FocusTrap {
    id: string;
    isEnabled: boolean;
    setEnabled(isEnabled: boolean): void;
}

export type FocusTrapListener = (isEnabled: boolean, focusTraps: FocusTrap[]) => void;
```
