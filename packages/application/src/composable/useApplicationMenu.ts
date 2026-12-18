import { useBreakpoints } from '@flux-ui/components';
import { computed, type ComputedRef, type Ref } from 'vue';
import type { FluxApplicationContextInfo, FluxApplicationLayout } from '../data';
import useApplicationInjection from './useApplicationInjection';

export default function (): UseApplicationMenu {
    const {
        activeContext,
        contexts,
        isMenuCollapsed,
        isMenuOpen,
        layout,
        totalLevels,
        viewIndex,
        goToChild,
        goToCurrent,
        goToLevel,
        goToMain,
        goToParent
    } = useApplicationInjection();

    const {lg} = useBreakpoints();

    // Below lg the menu is an offcanvas that opens, from lg up it is a rail that collapses.
    const isMenuExpanded = computed({
        get: () => lg.value ? !isMenuCollapsed.value : isMenuOpen.value,
        set: expanded => {
            if (lg.value) {
                isMenuCollapsed.value = !expanded;
            } else {
                isMenuOpen.value = expanded;
            }
        }
    });

    const isMainMenuVisible = computed(() => viewIndex.value === 0);
    const canGoBack = computed(() => viewIndex.value > 0);
    const canGoForward = computed(() => viewIndex.value < totalLevels.value - 1);

    return {
        activeContext,
        canGoBack,
        canGoForward,
        contexts,
        isMainMenuVisible,
        isMenuCollapsed,
        isMenuExpanded,
        isMenuOpen,
        layout,
        totalLevels,
        viewIndex,

        goToChild,
        goToCurrent,
        goToLevel,
        goToMain,
        goToParent,

        close: () => isMenuExpanded.value = false,
        open: () => isMenuExpanded.value = true,
        toggle: () => isMenuExpanded.value = !isMenuExpanded.value,

        // Convenience aliases mapping onto the viewIndex model.
        showMainMenu: goToMain,
        showContextMenu: goToCurrent,
        toggleMainMenu: () => {
            if (viewIndex.value === 0) {
                goToCurrent();
            } else {
                goToMain();
            }
        }
    };
}

type UseApplicationMenu = {
    readonly activeContext: ComputedRef<FluxApplicationContextInfo | undefined>;
    readonly canGoBack: ComputedRef<boolean>;
    readonly canGoForward: ComputedRef<boolean>;
    readonly contexts: ComputedRef<readonly FluxApplicationContextInfo[]>;
    readonly isMainMenuVisible: ComputedRef<boolean>;
    readonly isMenuCollapsed: Ref<boolean>;
    readonly isMenuExpanded: Ref<boolean>;
    readonly isMenuOpen: Ref<boolean>;
    readonly layout: Ref<FluxApplicationLayout>;
    readonly totalLevels: ComputedRef<number>;
    readonly viewIndex: Ref<number>;
    close(): void;
    goToChild(): void;
    goToCurrent(): void;
    goToLevel(index: number): void;
    goToMain(): void;
    goToParent(): void;
    open(): void;
    showContextMenu(): void;
    showMainMenu(): void;
    toggle(): void;
    toggleMainMenu(): void;
};
