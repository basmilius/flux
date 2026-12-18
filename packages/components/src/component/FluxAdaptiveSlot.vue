<template>
    <div
        v-bind="$attrs"
        ref="element"
        :class="$style.adaptiveSlot"
        :style="group ? 'flex-shrink: 0' : undefined">
        <slot v-if="isDefaultVisible"/>
        <slot
            v-else
            name="fallback"/>
    </div>

    <div
        ref="defaultMeasurer"
        :class="$style.adaptiveSlotMeasurer"
        aria-hidden="true">
        <slot/>
    </div>

    <div
        ref="fallbackMeasurer"
        :class="$style.adaptiveSlotMeasurer"
        aria-hidden="true">
        <slot name="fallback"/>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { unwrapElement } from '@basmilius/common';
    import { animationFrameDebounce } from '@basmilius/utils';
    import { getCurrentInstance, onMounted, onUnmounted, ref, toRef, useTemplateRef, watch } from 'vue';
    import { useAdaptiveGroupInjection } from '~flux/components/composable';
    import $style from '~flux/components/css/component/AdaptiveSlot.module.scss';

    defineOptions({
        inheritAttrs: false
    });

    const {
        priority = 1
    } = defineProps<{
        readonly priority?: number;
    }>();

    defineSlots<{
        default(): any;
        fallback?(): any;
    }>();

    const group = useAdaptiveGroupInjection();
    const instance = getCurrentInstance()!;

    const elementRef = useTemplateRef('element');
    const defaultMeasurerRef = useTemplateRef('defaultMeasurer');
    const fallbackMeasurerRef = useTemplateRef('fallbackMeasurer');

    const isDefaultVisible = ref(true);
    const desiredDefaultWidth = ref(0);
    const desiredFallbackWidth = ref(0);

    const priorityRef = toRef(() => priority);

    watch([defaultMeasurerRef, fallbackMeasurerRef], ([defaultMeasurer, fallbackMeasurer], _, onCleanup) => {
        if (!defaultMeasurer) {
            return;
        }

        const update = () => {
            desiredDefaultWidth.value = defaultMeasurer.offsetWidth;
            desiredFallbackWidth.value = fallbackMeasurer?.offsetWidth ?? 0;
        };

        const observer = new ResizeObserver(update);
        observer.observe(defaultMeasurer);

        if (fallbackMeasurer) {
            observer.observe(fallbackMeasurer);
        }

        observer.observe(document.documentElement);

        update();

        onCleanup(() => {
            observer.disconnect();
        });
    }, {immediate: true});

    if (group) {
        onMounted(() => {
            group.register(instance.uid, {
                priority: priorityRef,
                desiredDefaultWidth,
                desiredFallbackWidth,
                isDefaultVisible
            });
        });

        onUnmounted(() => {
            group.unregister(instance.uid);
        });
    } else {
        // In pixels. Without it, sub-pixel ResizeObserver changes toggle between default and fallback.
        const REEXPAND_THRESHOLD = 3;

        let lastFailedParentWidth = -1;

        const reflow = animationFrameDebounce(() => {
            const element = unwrapElement(elementRef);

            if (!element || !isDefaultVisible.value) {
                return;
            }

            const desired = desiredDefaultWidth.value;
            const available = element.clientWidth;

            if (desired > available) {
                lastFailedParentWidth = element.parentElement?.clientWidth ?? -1;
                isDefaultVisible.value = false;
            } else {
                lastFailedParentWidth = -1;
            }
        });

        watch(elementRef, (element, _, onCleanup) => {
            if (!element) {
                return;
            }

            const parent = element.parentElement;

            const observer = new ResizeObserver(entries => {
                for (const entry of entries) {
                    if (entry.target === parent && !isDefaultVisible.value && parent.clientWidth > lastFailedParentWidth + REEXPAND_THRESHOLD) {
                        isDefaultVisible.value = true;
                    }
                }

                reflow();
            });

            observer.observe(element);

            if (parent) {
                observer.observe(parent);
            }

            observer.observe(document.documentElement);

            onCleanup(() => {
                observer.disconnect();
            });
        }, {immediate: true});

        // Only when the content shrank. Expanding after growth would collapse again at once.
        watch(desiredDefaultWidth, (width, previous) => {
            if (width < previous) {
                lastFailedParentWidth = -1;
                isDefaultVisible.value = true;
            }
        });
    }
</script>
