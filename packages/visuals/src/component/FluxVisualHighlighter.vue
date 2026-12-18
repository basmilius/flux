<template>
    <span
        ref="target"
        :class="$style.highlighter">
        <slot/>
    </span>
</template>

<script
    lang="ts"
    setup>
    import { useInView } from '@basmilius/common';
    import { prefersReducedMotion } from '@basmilius/utils';
    import type { FluxVisualHighlighterVariant } from '@flux-ui/types';
    import { annotate } from 'rough-notation';
    import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue';
    import { type HighlighterGroupEntry, useHighlighterGroupInjection } from '~flux/visuals/composable/private';
    import $style from '~flux/visuals/css/component/Highlighter.module.scss';

    const emit = defineEmits<{
        hide: [];
        show: [];
    }>();

    // The annotation props have no defaults here, because an enclosing group supplies the value of an unset prop.
    const {
        variant,
        color,
        strokeWidth,
        animationDuration,
        iterations,
        padding,
        // An explicit undefined, because Vue turns an absent boolean prop into false.
        isMultiline = undefined,
        whenInView = false
    } = defineProps<{
        readonly variant?: FluxVisualHighlighterVariant;
        readonly color?: string;
        readonly strokeWidth?: number;
        readonly animationDuration?: number;
        readonly iterations?: number;
        readonly padding?: number;
        readonly isMultiline?: boolean;
        readonly whenInView?: boolean;
    }>();

    defineSlots<{
        default(): any;
    }>();

    const targetRef = useTemplateRef('target');

    const group = useHighlighterGroupInjection();
    const inView = group ? shallowRef(true) : useInView(targetRef, {initial: !whenInView});

    const effectiveVariant = computed(() => variant ?? group?.defaults.variant ?? 'highlight');
    const effectiveColor = computed(() => color ?? group?.defaults.color ?? 'var(--warning-border)');
    const effectiveStrokeWidth = computed(() => strokeWidth ?? group?.defaults.strokeWidth ?? 1.5);
    const effectiveAnimationDuration = computed(() => animationDuration ?? group?.defaults.animationDuration ?? 500);
    const effectiveIterations = computed(() => iterations ?? group?.defaults.iterations ?? 2);
    const effectivePadding = computed(() => padding ?? group?.defaults.padding ?? 2);
    const effectiveMultiline = computed(() => isMultiline ?? group?.defaults.isMultiline ?? true);

    let annotation: ReturnType<typeof annotate> | null = null;
    let entry: HighlighterGroupEntry | null = null;
    let observer: ResizeObserver | null = null;
    let settleTimer: number | undefined;
    let shownTimer: number | undefined;
    let revealed = false;

    // rough-notation cannot change the type of an existing annotation, so every change builds a new one.
    watch([effectiveVariant, effectiveColor, effectiveStrokeWidth, effectiveAnimationDuration, effectiveIterations, effectivePadding, effectiveMultiline], () => build());

    watch(inView, () => {
        if (!group) {
            reveal();
        }
    });

    onMounted(() => {
        const element = targetRef.value;

        if (group && element) {
            entry = {element, getAnnotation: () => annotation};
            group.add(entry);
        }

        build();
    });

    onBeforeUnmount(() => {
        if (group && entry) {
            group.remove(entry);
            entry = null;
        }

        window.clearTimeout(shownTimer);
        stopSettleWatch();
        annotation?.remove();
        annotation = null;
    });

    // rough-notation has no completion callback, so a timer emits the event.
    function emitShown(): void {
        window.clearTimeout(shownTimer);

        if (prefersReducedMotion()) {
            emit('show');

            return;
        }

        shownTimer = window.setTimeout(() => emit('show'), effectiveAnimationDuration.value);
    }

    function show(): void {
        if (!annotation) {
            return;
        }

        revealed = true;
        stopSettleWatch();
        annotation.show();
        emitShown();
    }

    function hide(): void {
        if (!annotation) {
            return;
        }

        window.clearTimeout(shownTimer);
        annotation.hide();
        emit('hide');
    }

    function replay(): void {
        if (!annotation) {
            return;
        }

        annotation.hide();
        annotation.show();
        emitShown();
    }

    function reveal(): void {
        if (revealed || !annotation || !inView.value) {
            return;
        }

        show();
    }

    function stopSettleWatch(): void {
        window.clearTimeout(settleTimer);
        observer?.disconnect();
        observer = null;
    }

    function build(): void {
        annotation?.remove();
        annotation = null;
        stopSettleWatch();
        revealed = false;

        const element = targetRef.value;

        if (!element) {
            return;
        }

        annotation = annotate(element, {
            type: effectiveVariant.value,
            color: effectiveColor.value,
            strokeWidth: effectiveStrokeWidth.value,
            animationDuration: effectiveAnimationDuration.value,
            iterations: effectiveIterations.value,
            padding: effectivePadding.value,
            multiline: effectiveMultiline.value,
            animate: !prefersReducedMotion()
        });

        if (group) {
            group.notify();

            return;
        }

        if (typeof ResizeObserver === 'undefined') {
            reveal();

            return;
        }

        // The layout can still change after mount, for example when a web font loads.
        // Without the delay, the animation plays at the old position of the text.
        observer = new ResizeObserver(() => {
            window.clearTimeout(settleTimer);
            settleTimer = window.setTimeout(() => reveal(), 80);
        });

        observer.observe(element);
        observer.observe(document.body);
    }

    defineExpose({
        hide,
        replay,
        show
    });
</script>
