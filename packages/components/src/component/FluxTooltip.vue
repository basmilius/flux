<script lang="ts">
    import { defineComponent, getCurrentInstance, onMounted, onUnmounted, type PropType, ref, type SlotsType, type VNode } from 'vue';
    import { addTooltip, removeTooltip } from '~flux/components/data';

    export default defineComponent({
        props: {
            content: String as PropType<string | undefined>,
            direction: String as PropType<'horizontal' | 'vertical'>
        },
        slots: Object as SlotsType<{
            content: () => VNode[],
            default: () => VNode[],
        }>,
        setup(props, {slots}) {
            const instance = getCurrentInstance()!;

            const tooltipId = ref<number | null>(null);
            let describedElement: HTMLElement | null = null;

            onMounted(() => {
                const elm = instance.proxy!.$el;
                elm.addEventListener('mouseenter', onHover, {passive: true});
                elm.addEventListener('mouseleave', onLeave, {passive: true});
                elm.addEventListener('focusin', onFocusIn);
                elm.addEventListener('focusout', onLeave);
            });

            onUnmounted(() => {
                const elm = instance.proxy!.$el;
                elm.removeEventListener('mouseenter', onHover);
                elm.removeEventListener('mouseleave', onLeave);
                elm.removeEventListener('focusin', onFocusIn);
                elm.removeEventListener('focusout', onLeave);
                onLeave();
            });

            function show(target: HTMLElement): void {
                onLeave();

                if ((props.content?.trim().length ?? 0) === 0 && !slots.content) {
                    return;
                }

                const id = addTooltip({
                    content: props.content,
                    contentSlot: slots.content,
                    direction: props.direction || 'vertical',
                    origin: instance.proxy?.$el
                });

                tooltipId.value = id;
                describedElement = target;
                describedElement.setAttribute('aria-describedby', `flux-tooltip-${id}`);

                // Use capture, so Escape closes the tooltip before the dialog around it receives the key.
                window.addEventListener('keydown', onKeyDown, {capture: true});
            }

            function onFocusIn(evt: FocusEvent): void {
                const target = evt.target;

                if (!(target instanceof HTMLElement) || !target.matches(':focus-visible')) {
                    return;
                }

                show(target);
            }

            function onHover(): void {
                show(instance.proxy!.$el);
            }

            function onKeyDown(evt: KeyboardEvent): void {
                if (evt.key !== 'Escape') {
                    return;
                }

                evt.preventDefault();
                onLeave();
            }

            function onLeave(): void {
                window.removeEventListener('keydown', onKeyDown, {capture: true});
                describedElement?.removeAttribute('aria-describedby');
                describedElement = null;

                if (tooltipId.value) {
                    removeTooltip(tooltipId.value);
                    tooltipId.value = null;
                }
            }

            return () => (slots.default?.() ?? [])[0] ?? null;
        }
    });
</script>
