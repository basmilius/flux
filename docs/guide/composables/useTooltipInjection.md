# useTooltipInjection

This composable provides access to the [Tooltip](../../components/tooltip) provider context. It has a `calculate` method that recalculates the position of the tooltip.

## Usage

```ts
import { useTooltipInjection } from '@flux-ui/components';

const { calculate } = useTooltipInjection();

// Trigger position recalculation
calculate();
```

## Type declarations

```ts
declare function useTooltipInjection(): {
    calculate(): void;
};
```

## Used by

- [Tooltip](../../components/tooltip)
