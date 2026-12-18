# useFilterInjection

This composable provides access to the [Filter](../../components/filter/) context. Filter components use it to read and change the state of the parent filter. Apart from `back`, every function takes the `name` of a filter as its first argument.

## Usage

```ts
import { useFilterInjection } from '@flux-ui/components';

const { state, back, clear, getDefinition, getValue, hasValue, reset, setValue } = useFilterInjection();
```

## Type declarations

```ts
import type { FluxFilterDefinition, FluxFilterState, FluxFilterValue } from '@flux-ui/types';
import type { Ref } from 'vue';

declare function useFilterInjection(): {
    readonly cache: Map<string, unknown>;
    readonly state: Ref<FluxFilterState>;

    back(): void;
    clear(name: string | number): void;
    getDefinition(name: string | number): FluxFilterDefinition | undefined;
    getValue(name: string | number): FluxFilterValue | undefined;
    hasValue(name: string | number): boolean;
    reset(name: string | number): void;
    setValue(name: string | number, value?: FluxFilterValue): void;
};
```

`clear` removes the value of a filter. `reset` puts back its `defaultValue`, or removes the value when the filter has none. Both return to the filter menu. `cache` keeps the options that async filters have already fetched.

## Used by

- [Filter](../../components/filter/)
    - [Date](../../components/filter/date)
    - [Option](../../components/filter/option)
    - [Options](../../components/filter/options)
    - [Range](../../components/filter/range)
