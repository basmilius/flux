<template>
    <div :class="$style.application">
        <slot name="menu"/>

        <div :class="$style.applicationBody">
            <slot/>
        </div>

        <slot name="side"/>

        <button
            type="button"
            :aria-label="translate('flux.application.closeMenu')"
            :class="$style.applicationMenuBackdrop"
            @click="isMenuOpen = false"/>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { useBreakpoints } from '@flux-ui/components';
    import { useRemembered } from '@flux-ui/internals';
    import { computed, onMounted, onUnmounted, provide, ref, shallowRef, toRef, type VNode, watch } from 'vue';
    import { useTranslate } from '../composable/private';
    import { type FluxApplicationContextInfo, FluxApplicationInjectionKey, type FluxApplicationLayout } from '../data';
    import { useNamedRoutes, useRoute } from '../routing';
    import $style from '~flux/application/css/component/Application.module.scss';

    const {
        contextMenuName = 'menu',
        isDesktopMenuToggleVisible = false
    } = defineProps<{
        readonly contextMenuName?: string;
        readonly isDesktopMenuToggleVisible?: boolean;
    }>();

    defineSlots<{
        default(): VNode[];
        menu(): VNode[];
        side(): VNode[];
    }>();

    const translate = useTranslate();

    let readyFrame: number | undefined;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;

    const contextStack = shallowRef<FluxApplicationContextInfo[]>([]);
    const layout = ref<FluxApplicationLayout>('default');
    const viewIndex = ref(0);

    // The server cannot read the remembered value, so the first render uses the default and onMounted applies it.
    const isMenuCollapsed = ref(true);
    const isMenuOpen = ref(false);

    const rememberedMenuCollapsed = useRemembered('application-menu-collapsed', true);
    const matchedMenuRoutes = useNamedRoutes(toRef(() => contextMenuName));
    const route = useRoute();
    const {lg} = useBreakpoints();

    const activeContext = computed(() => contextStack.value.at(-1));
    const contexts = computed(() => contextStack.value);
    const totalLevels = computed(() => 1 + matchedMenuRoutes.value.length);

    // Without a router there is nothing to navigate, so the shell keeps its level.
    if (route) {
        watch(() => route.fullPath, () => {
            viewIndex.value = totalLevels.value - 1;
            isMenuOpen.value = false;
        });
    }

    watch(lg, isLarge => {
        if (isLarge) {
            isMenuOpen.value = false;
        }
    });

    watch(isMenuCollapsed, collapsed => {
        rememberedMenuCollapsed.value = collapsed;
    });

    watch(totalLevels, (next) => {
        viewIndex.value = clampViewIndex(viewIndex.value);

        // On initial route resolve, totalLevels jumps from 1 to its
        // real value. Snap to the deepest level so the user lands on
        // the right context without seeing a slide animation.
        if (viewIndex.value === 0 && next > 1) {
            viewIndex.value = next - 1;
        }
    }, {immediate: true});

    watch(isMenuOpen, open => {
        if (typeof document === 'undefined') {
            return;
        }

        if (open) {
            document.documentElement.dataset.applicationMenuOpen = '';
        } else {
            delete document.documentElement.dataset.applicationMenuOpen;
        }
    }, {immediate: true});

    onMounted(() => {
        isMenuCollapsed.value = rememberedMenuCollapsed.value;

        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('resize', onResize, {passive: true});

        // Restore the remembered menu state before enabling sub-header transitions.
        readyFrame = requestAnimationFrame(() => {
            readyFrame = requestAnimationFrame(() => {
                readyFrame = undefined;
                document.documentElement.dataset.applicationReady = '';
            });
        });
    });

    onUnmounted(() => {
        if (typeof window !== 'undefined') {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('resize', onResize);
        }

        if (readyFrame !== undefined) {
            cancelAnimationFrame(readyFrame);
            readyFrame = undefined;
        }

        if (resizeTimer !== undefined) {
            clearTimeout(resizeTimer);
            resizeTimer = undefined;
        }

        if (typeof document !== 'undefined') {
            delete document.documentElement.dataset.applicationMenuOpen;
            delete document.documentElement.dataset.applicationReady;
            delete document.documentElement.dataset.applicationResizing;
        }
    });

    function clampViewIndex(target: number): number {
        if (target < 0) {
            return 0;
        }
        const max = totalLevels.value - 1;
        if (target > max) {
            return max;
        }
        return target;
    }

    function goToLevel(index: number): void {
        viewIndex.value = clampViewIndex(index);
    }

    function goToMain(): void {
        viewIndex.value = 0;
    }

    function goToCurrent(): void {
        viewIndex.value = totalLevels.value - 1;
    }

    function goToParent(): void {
        viewIndex.value = clampViewIndex(viewIndex.value - 1);
    }

    function goToChild(): void {
        viewIndex.value = clampViewIndex(viewIndex.value + 1);
    }

    function onKeyDown(evt: KeyboardEvent): void {
        if (evt.key !== 'Escape' || evt.defaultPrevented || !isMenuOpen.value) {
            return;
        }

        isMenuOpen.value = false;
    }

    function onResize(): void {
        if (typeof document === 'undefined') {
            return;
        }

        document.documentElement.dataset.applicationResizing = '';

        if (resizeTimer !== undefined) {
            clearTimeout(resizeTimer);
        }

        resizeTimer = setTimeout(() => {
            delete document.documentElement.dataset.applicationResizing;
            resizeTimer = undefined;
        }, 150);
    }

    function pushContext(info: FluxApplicationContextInfo): void {
        contextStack.value = [...contextStack.value, info];
    }

    function removeContext(id: symbol): void {
        contextStack.value = contextStack.value.filter(entry => entry.id !== id);
    }

    function updateContext(id: symbol, info: Omit<FluxApplicationContextInfo, 'id'>): void {
        const index = contextStack.value.findIndex(entry => entry.id === id);

        if (index === -1) {
            return;
        }

        const stack = [...contextStack.value];
        stack[index] = {id, ...info};
        contextStack.value = stack;
    }

    provide(FluxApplicationInjectionKey, {
        activeContext,
        contexts,
        isDesktopMenuToggleVisible: toRef(() => isDesktopMenuToggleVisible),
        isMenuCollapsed,
        isMenuOpen,
        layout,
        totalLevels,
        viewIndex,
        goToChild,
        goToCurrent,
        goToLevel,
        goToMain,
        goToParent,
        pushContext,
        removeContext,
        updateContext
    });
</script>
