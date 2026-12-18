import { unwrapElement } from '@basmilius/common';
import { computed, type MaybeRefOrGetter, ref, type Ref, toValue, unref, watch } from 'vue';
import { getFocusableElements, isActiveElement, isSSR, type TemplateRef, wrapFocus } from '../util';
import useFocusTrapLock from './useFocusTrapLock';
import useFocusTrapReturn from './useFocusTrapReturn';

export default function (containerRef: TemplateRef<HTMLElement>, options: UseFocusTrapOptions = {}): void {
    if (isSSR) {
        return;
    }

    const {disable = ref(false), disableReturn = ref(false), attachTo = null} = options;
    const isLocked = useFocusTrapLock(() => options.isOpen === undefined ? !!unwrapElement(containerRef) : toValue(options.isOpen));

    // A disabled trap keeps its place in the stack, so the trap below it stays off.
    // A context menu needs that while one of its submenus has the keyboard.
    const enabled = computed(() => isLocked.value && !unref(disable));

    useFocusTrapReturn(containerRef, disableReturn);

    watch(containerRef, (_, __, onCleanup) => {
        const container = unwrapElement<HTMLElement>(containerRef);
        const attach = attachTo || document;

        if (enabled.value && container && document.activeElement && !container.contains(document.activeElement) && !container.querySelector('[autofocus]')) {
            wrapFocus(container, document.activeElement, true);
        }

        function onFocusIn(evt: FocusEvent): void {
            if (!enabled.value || !container) {
                return;
            }

            const newFocusElement = (evt.target as HTMLElement | null) || document.body;

            if (container.contains(newFocusElement)) {
                return;
            }

            evt.preventDefault();
            evt.stopImmediatePropagation();

            wrapFocus(container, newFocusElement);
        }

        function onFocusOut(evt: FocusEvent): void {
            if (!enabled.value || !container) {
                return;
            }

            // onFocusIn handles focus that moves to another element. A check here on the element that
            // loses focus would pull focus back while it returns from a dialog that just closed.
            if (evt.relatedTarget && evt.relatedTarget !== document.body) {
                return;
            }

            evt.preventDefault();
            container.focus();

            const newFocusElement = (evt.target as HTMLElement | null) || document.body;

            if (container.contains(newFocusElement)) {
                return;
            }

            wrapFocus(container, newFocusElement);
        }

        attach.addEventListener('focusin', onFocusIn as EventListener, {capture: true});
        attach.addEventListener('focusout', onFocusOut as EventListener, {capture: true});

        if (container) {
            const autofocusElement = container.querySelector<HTMLElement>('[autofocus]');

            if (autofocusElement) {
                autofocusElement.focus();
            } else {
                const elements = getFocusableElements(container);
                const isActiveIndex = elements.findIndex(elm => isActiveElement(elm) && !elm.hasAttribute('aria-disabled'));
                const notDisabledIndex = elements.findIndex(elm => !elm.hasAttribute('aria-disabled'));
                let element = elements[0];

                if (isActiveIndex > -1) {
                    element = elements[isActiveIndex];
                } else if (notDisabledIndex > -1) {
                    element = elements[notDisabledIndex];
                }

                if (element) {
                    element.focus();
                } else {
                    container.focus();
                }
            }
        }

        onCleanup(() => {
            attach.removeEventListener('focusin', onFocusIn as EventListener, {capture: true});
            attach.removeEventListener('focusout', onFocusOut as EventListener, {capture: true});
        });
    }, {immediate: true});

    watch(disable, () => {
        const container = unwrapElement<HTMLElement>(containerRef);

        if (!enabled.value || !container) {
            return;
        }

        const elements = getFocusableElements(container as HTMLElement);

        if (elements.includes(document.activeElement as HTMLElement)) {
            return;
        }

        elements[0]?.focus();
    }, {immediate: true});
}

type UseFocusTrapOptions = {
    attachTo?: HTMLElement | Document;
    disable?: Ref<boolean>;
    disableReturn?: Ref<boolean>;

    /**
     * Decides when the trap joins and leaves the stack. Without it the trap follows its container, whose
     * order is undefined between traps that open in the same tick.
     */
    isOpen?: MaybeRefOrGetter<boolean>;
};
