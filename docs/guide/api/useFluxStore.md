# useFluxStore

Provides access to the global Flux store, which holds the open dialogs, snackbars and tooltips. Flux components use it internally.

## Usage

```ts
import { useFluxStore } from '@flux-ui/components';

const store = useFluxStore();

// Check if any dialogs are open
if (store.inertMain.value) {
    console.log('A dialog is currently blocking the main content.');
}
```

## Type declarations

```ts
import type { ComputedRef } from 'vue';

declare function useFluxStore(): FluxStore;

interface FluxStore {
    readonly alerts: FluxAlertObject[];
    readonly confirms: FluxConfirmObject[];
    readonly prompts: FluxPromptObject[];
    readonly snackbars: FluxSnackbarObject[];
    readonly tooltips: FluxTooltipObject[];

    readonly dialogs: number[];
    readonly dialogCount: number;
    readonly inertMain: ComputedRef<boolean>;
    readonly shadeOpacity: ComputedRef<number>;
    readonly tooltip: ComputedRef<FluxTooltipObject | null>;

    addAlert(spec: Omit<FluxAlertObject, 'id'>): number;
    addConfirm(spec: Omit<FluxConfirmObject, 'id'>): number;
    addPrompt(spec: Omit<FluxPromptObject, 'id'>): number;
    addSnackbar(spec: Omit<FluxSnackbarObject, 'id'>): number;
    addTooltip(spec: Omit<FluxTooltipObject, 'id'>): number;

    removeAlert(id: number): void;
    removeConfirm(id: number): void;
    removePrompt(id: number): void;
    removeSnackbar(id: number): void;
    removeTooltip(id: number): void;

    updateSnackbar(id: number, spec: Partial<Omit<FluxSnackbarObject, 'id'>>): void;
    updateTooltip(id: number, spec: Partial<Omit<FluxTooltipObject, 'id'>>): void;

    pauseSnackbar(id: number): void;
    resumeSnackbar(id: number): void;

    registerDialog(): FluxDialogRegistration;

    showAlert(spec: Omit<FluxAlertObject, 'id' | 'onClose'>): Promise<void>;
    showConfirm(spec: Omit<FluxConfirmObject, 'id' | 'onCancel' | 'onConfirm'>): Promise<boolean>;
    showPrompt(spec: Omit<FluxPromptObject, 'id' | 'onCancel' | 'onConfirm'>): Promise<string | false>;
    showSnackbar(options: FluxSnackbarOptions): Promise<void>;
}

interface FluxDialogRegistration {
    readonly id: number;

    getPosition(): number;
    isCurrent(): boolean;
    setShadeOpacity(opacity: number): void;
    unregister(): void;
}

type FluxSnackbarOptions = Omit<FluxSnackbarObject, 'id'> & {
    readonly duration?: number;
    readonly signal?: AbortSignal;
};
```

`shadeOpacity` is the opacity of the shade behind the top dialog, from `0` to `1`. A dialog changes its own with `setShadeOpacity`. `duration` is in milliseconds and defaults to `6000`; `0` or `Infinity` keeps the snackbar open. Aborting `signal` closes it.

::: tip
To show dialogs and snackbars, use [showAlert](../../components/attention/alert), [showConfirm](../../components/attention/confirm), [showPrompt](../../components/attention/prompt) and [showSnackbar](../../components/attention/snackbar) instead of the store.
:::
