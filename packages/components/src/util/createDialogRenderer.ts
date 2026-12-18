import { flattenVNodeTree, useFocusTrap } from '@flux-ui/internals';
import { Comment, type Component, h, type InjectionKey, onMounted, onUnmounted, provide, type Ref, ref, type SetupContext, type Slots, Teleport, type VNode, watch } from 'vue';
import { type FluxDialogRegistration, registerDialog } from '~flux/components/data';
import $style from '~flux/components/css/component/Overlay.module.scss';

type Emit = SetupContext<['close']>['emit'];
type Props = {
    readonly isCloseable?: boolean;
    readonly viewKey?: string;
};

export type FluxDialogContext = {
    readonly labelledBy: Ref<string | undefined>;
    readonly label: Ref<string | undefined>;
};

export type FluxDialogRenderer = {
    readonly dialogRef: Ref<HTMLElement | undefined>;
    getRegistration(): FluxDialogRegistration | null;
    render(): VNode | null;
};

export const FluxDialogInjectionKey: InjectionKey<FluxDialogContext> = Symbol('flux:dialog');

const TARGET_SELECTOR = `.${$style.overlayProvider.replaceAll(' ', '.')}`;
let DIALOG_ID = 0;

export default function (attrs: object, props: Props, emit: Emit, slots: Slots, className: string | (() => string), transition: Component): FluxDialogRenderer {
    const dialogId = `flux-dialog:${DIALOG_ID++}`;
    let registration: FluxDialogRegistration | null = null;

    const dialogRef = ref<HTMLElement>();
    const labelledBy = ref<string>();
    const label = ref<string>();
    const isMounted = ref(false);
    const isRegistered = ref(false);

    provide(FluxDialogInjectionKey, {labelledBy, label});

    // The registration decides which dialog is on top, so the trap joins the stack together with it.
    useFocusTrap(dialogRef, {isOpen: isRegistered});

    onMounted(() => {
        isMounted.value = true;
    });

    onUnmounted(() => unregister());

    watch(dialogRef, (dialog, _, onCleanup) => {
        if (!dialog) {
            return;
        }

        dialog.addEventListener('keydown', onKeyDown);

        onCleanup(() => {
            dialog.removeEventListener('keydown', onKeyDown);
        });
    });

    function onKeyDown(evt: KeyboardEvent): void {
        // A popup inside the dialog (a select, a menu) that handled Escape itself marks it as
        // handled, so the dialog leaves it alone and only that popup closes.
        if (evt.key !== 'Escape' || evt.defaultPrevented || !registration || !props.isCloseable || !registration.isCurrent()) {
            return;
        }

        evt.preventDefault();
        evt.stopPropagation();
        emit('close');
    }

    function register(): FluxDialogRegistration {
        if (!registration) {
            registration = registerDialog();
            isRegistered.value = true;
        }

        return registration;
    }

    function unregister(): void {
        registration?.unregister();
        registration = null;
        isRegistered.value = false;
    }

    function render(): VNode | null {
        // The teleport target is rendered by FluxOverlayProvider further down the tree, so on
        // the server it is not hydrated yet when a dialog resolves it. Teleport then parks its
        // anchors inside it, hydrating the provider wipes them again as stray children, and the
        // dialog can no longer move into the target once it opens. Mount client side instead.
        if (!isMounted.value) {
            return null;
        }

        const children = flattenVNodeTree(slots.default?.() ?? []);
        const isVisible = children.length > 0 && children.some(child => child.type !== Comment);
        let content: VNode | undefined;

        if (isVisible) {
            const registration = register();

            content = h('div', {
                key: props.viewKey ?? dialogId,
                ref: dialogRef,
                class: [typeof className === 'function' ? className() : className, registration.isCurrent() && $style.isCurrent],
                style: {
                    zIndex: registration.getPosition() + 1000
                },
                role: (attrs as {readonly role?: string}).role ?? 'dialog',
                'aria-modal': 'true',
                'aria-labelledby': labelledBy.value,
                'aria-label': labelledBy.value ? undefined : label.value,
                tabindex: 0
            }, children);
        } else {
            unregister();
        }

        return h(Teleport, {defer: true, disabled: !content, to: TARGET_SELECTOR}, [
            h(transition, attrs, {
                default: () => content
            })
        ]);
    }

    return {
        dialogRef,
        getRegistration: () => registration,
        render
    };
}
