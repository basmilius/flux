# flattenVNodeTree

Flattens a VNode tree by replacing every fragment with its children. All other VNodes stay in the result.

## Usage

```ts
import { flattenVNodeTree } from '@flux-ui/internals';
import { useSlots } from 'vue';

const slots = useSlots();
const flattened = flattenVNodeTree(slots.default?.() ?? []);
```

## Type declarations

```ts
import type { VNode } from 'vue';

export declare function flattenVNodeTree(
    vnodes: VNode[]
): VNode[];
```
