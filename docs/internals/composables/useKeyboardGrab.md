# useKeyboardGrab

A generic keyboard-grab state machine, so anything that can be dragged with a pointer can be moved with a keyboard too. It maps <kbd>Space</kbd> and <kbd>Enter</kbd> onto grabbing and dropping, <kbd>Escape</kbd> onto canceling and the arrow keys onto moving, and announces every one of those to assistive technology.

The movement itself is not part of the composable. It calls `onMove` with a direction, and the host decides what that means in its own layout.

## Usage

```ts
import { useKeyboardGrab } from '@flux-ui/internals';
import { ref } from 'vue';

const {isGrabbed, handleKeyDown, release} = useKeyboardGrab({
    isDraggable,
    itemId,
    grabbedId,
    onGrab: () => ({column: columnId.value, index: index.value}),
    onMove: direction => move(direction),
    onCommit: origin => commit(origin),
    onCancel: origin => restore(origin)
});
```

Bind `handleKeyDown` to the item's `keydown` and use `isGrabbed` to style the item while it is being moved.

::: tip
`grabbedId` is shared state. It holds the id of the item that is currently grabbed, and the surrounding list owns it. `itemId` is the item's own id, so `isGrabbed` is true for at most one item at a time.
:::

::: info
The value `onGrab` returns comes back to `onCommit` and `onCancel` as `origin`, so a cancel can restore the original position. A host that remounts mid-grab loses that value, and both callbacks then receive `null`.
:::

## Announcements

The composable announces messages through `defaultKeyboardGrabAnnounce`, which writes into a single polite live region appended to the document. Pass an `announce` of your own to route them elsewhere, for example through your application's own live region.

The messages themselves are English by default. Pass `messages` to translate them; a message you leave out keeps its default. A getter is read at the moment of the announcement, so it follows a change of locale.

```ts
useKeyboardGrab({
    // ...
    messages: () => ({
        grabbed: t('grabbed'),
        dropped: t('dropped')
    })
});
```

```ts
import { defaultKeyboardGrabAnnounce } from '@flux-ui/internals';

defaultKeyboardGrabAnnounce('Dropped');
```

## Type declarations

```ts
import type { ComputedRef, MaybeRefOrGetter, Ref } from 'vue';

declare function useKeyboardGrab<TPos>(options: UseKeyboardGrabOptions<TPos>): UseKeyboardGrabReturn;

declare function defaultKeyboardGrabAnnounce(message: string): void;

type KeyboardGrabDirection = 'up' | 'down' | 'left' | 'right';

type UseKeyboardGrabOptions<TPos> = {
    readonly isDraggable: Ref<boolean>;
    readonly itemId: Ref<string | number | null | undefined>;
    readonly grabbedId: Ref<string | number | null>;
    onGrab(): TPos;
    onMove(direction: KeyboardGrabDirection): void;
    onCommit(origin: TPos | null): void;
    onCancel(origin: TPos | null): void;
    announce?(message: string): void;
    readonly messages?: MaybeRefOrGetter<Partial<KeyboardGrabMessages>>;
};

type KeyboardGrabMessages = {
    readonly grabbed: string;
    readonly movedUp: string;
    readonly movedDown: string;
    readonly movedLeft: string;
    readonly movedRight: string;
    readonly dropped: string;
    readonly cancelled: string;
};

type UseKeyboardGrabReturn = {
    readonly isGrabbed: ComputedRef<boolean>;
    handleKeyDown(evt: KeyboardEvent): void;
    release(): void;
};
```

## Used by

- [Calendar](../../components/calendar/)
- [Kanban item](../../components/kanban/item)
- [Repeater](../../components/form/repeater)
