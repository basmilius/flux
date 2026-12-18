# useKanbanInjection

This composable provides access to the [Kanban](../../components/kanban/) context. It carries the drag state of the board and the registration an item or column needs to take part in it: which element belongs to which id, which column the pointer is over, and whether a drop is allowed there.

Use it when you render your own item or column and want it to be draggable like the ones that ship with it. It throws outside a `FluxKanban`.

## Usage

```ts
import { useKanbanInjection } from '@flux-ui/components';

const {
    disabled,
    dragState,
    registerItem,
    unregisterItem,
    startDrag
} = useKanbanInjection();
```

## Type declarations

The context holds more than the example above uses. `@flux-ui/components` exports `FluxKanbanInjection`, which describes all of it.

```ts
declare function useKanbanInjection(): FluxKanbanInjection;
```

## Used by

- [Kanban](../../components/kanban/)
