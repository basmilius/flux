# warn

Logs a console warning prefixed with `[Flux]`. Flux uses it to report misuse of a component.

## Usage

```ts
import { warn } from '@flux-ui/internals';

warn('Component requires a parent FluxRoot.');
```

## Type declarations

```ts
declare function warn(...data: any[]): void;
```
