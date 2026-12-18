---
outline: deep

emits:
    -   name: action
        description: Triggered when an action is clicked. The second argument closes the snackbar the same way its close button does.
        type: [ string, () => void ]

    -   name: close
        description: Triggered when the snackbar is closed.
        type: [ ]

props:
    -   name: actions
        description: The actions that are shown in the snackbar. As key-value pairs.
        type: Record<string, string>
        optional: true

    -   name: color
        description: The color of the snackbar.
        type: FluxColor
        optional: true

    -   name: icon
        description: The icon that is shown at the start of the snackbar.
        type: FluxIconName
        optional: true

    -   name: is-closeable
        description: Allows the snackbar to be closed manually.
        type: boolean
        optional: true

    -   name: is-loading
        description: Adds a loading state at the start of the snackbar.
        type: boolean
        optional: true

    -   name: is-rendered
        description: Renders the snackbar inline instead of globally.
        type: boolean
        optional: true

    -   name: message
        description: The message of the snackbar.
        type: string
        optional: true

    -   name: progress-indeterminate
        description: Indicates that the progress bar is in an indeterminate state.
        type: boolean
        optional: true

    -   name: progress-max
        description: Sets the max value of the progress bar.
        type: number
        optional: true

    -   name: progress-min
        description: Sets the min value of the progress bar.
        type: number
        optional: true

    -   name: progress-status
        description: Sets the status message of the progress bar.
        type: string
        optional: true

    -   name: progress-value
        description: Sets the value of the progress bar.
        type: number
        optional: true

    -   name: sub-message
        description: The sub-message of the snackbar.
        type: string
        optional: true

    -   name: title
        description: The title of the snackbar.
        type: string
        optional: true

slots:
    -   name: icon
        description: Custom content in place of the icon. A loading snackbar shows its spinner instead.

    -   name: message
        description: Custom content in place of the plain-text message.

requiredIcons:
    - xmark
---

# Snackbar

The snackbar notifies the user about a task the system has performed or will perform. It can also include actions the user can select.

::: render
render=../../code/components/attention/snackbar/preview.vue
:::

::: tip
For notifications that need prominence, consider using the [Notice](./notice) component.
:::

::: warning Requires FluxRoot
By default snackbars render through a parent [`<FluxRoot>`](../root). Without one in your app, nothing appears and no error is thrown. Set `is-rendered` to render a snackbar inline instead.
:::

<FrontmatterDocs/>

## Functional API

Snackbars can be part of your template and controlled with `v-if`, but they also have an api that you can use within scripts.

::: render
render=../../code/components/attention/snackbar/functional.vue
:::

::: code-group

```ts [Example]
showSnackbar({
    color: 'success',
    duration: 3000,
    icon: 'circle-check',
    message: 'Changes saved successfully.'
});
```

```ts [Declaration]
declare function showSnackbar(options: FluxSnackbarOptions): Promise<void>;
```

```ts [Options]
export type FluxSnackbarOptions = {
    readonly actions?: Record<string, string>;
    readonly color?: FluxColor;
    readonly duration?: number;
    readonly icon?: FluxIconName;
    readonly isCloseable?: boolean;
    readonly isLoading?: boolean;
    readonly isRendered?: boolean;
    readonly message?: string;
    readonly progressIndeterminate?: boolean;
    readonly progressMax?: number;
    readonly progressMin?: number;
    readonly progressStatus?: string;
    readonly progressValue?: number;
    readonly signal?: AbortSignal;
    readonly subMessage?: string;
    readonly title?: string;

    onAction?(actionKey: string, close: () => void): void;
    onClose?(): void;

    renderIcon?(): unknown;
    renderMessage?(): unknown;
};
```

:::

By default a snackbar dismisses itself after `duration` milliseconds (6000 by default). A `duration` of `0` or `Infinity` keeps it open until it is closed. Hovering the snackbar pauses this timer and moving the pointer away resumes it, so the message stays readable while the user is interacting with it.

Pass a `signal` to close a snackbar from outside, for example when the context it belongs to goes away. Aborting it closes the snackbar the same way its close button does; a signal that is already aborted shows nothing.

```ts
const controller = new AbortController();

showSnackbar({
    message: 'Syncing your workspace…',
    signal: controller.signal
});

// Later, when the snackbar no longer applies.
controller.abort();
```

## Custom content

The `icon` and `message` slots replace the icon and the plain-text message with your own content. The functional API takes the same content as `renderIcon` and `renderMessage`: functions that return what a Vue render function returns, such as the result of `h()`.

Clicking an action does not close the snackbar. The `action` event and `onAction` receive a `close` function as their second argument, which closes the snackbar the same way its close button does.

```ts
showSnackbar({
    actions: {open: 'Open'},
    renderIcon: () => h(FluxAvatar, {fallbackInitials: 'BM', size: 30}),
    renderMessage: () => [h('strong', 'Bas'), ' mentioned you in ', h('strong', 'Quarterly report')],
    onAction(actionKey, close): void {
        close();
    }
});
```

## Accessibility

Snackbars are announced to assistive technology through a live region. A `danger` snackbar uses `role="alert"` with `aria-live="assertive"` so it is announced immediately; all other colors use `role="status"` with `aria-live="polite"` to avoid interrupting the user.

## Examples

::: example Global || Snackbars render globally by-default.
example=../../code/components/attention/snackbar/global.vue
:::

::: example Actions || Actions can be added to the snackbar to request for input.
example=../../code/components/attention/snackbar/actions.vue
:::

::: example Custom content || The icon and message slots render your own content, and the action closes the snackbar.
example=../../code/components/attention/snackbar/slots.vue
:::

::: example Custom content (functional) || renderIcon and renderMessage do the same for showSnackbar.
example=../../code/components/attention/snackbar/custom-content.vue
:::

## Used components

- [Action](../action)
- [Icon](../icon)
- [Progress bar](../progress-bar)
- [Spinner](../spinner)
