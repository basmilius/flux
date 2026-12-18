import type { FluxIconName, FluxPressableType, FluxTo } from '@flux-ui/types';
import type { ComputedRef, InjectionKey, Ref } from 'vue';

export * from './i18n';

export const FluxApplicationInjectionKey: InjectionKey<FluxApplicationInjection> = Symbol();

export type FluxApplicationContextInfo = {
    readonly id: symbol;
    readonly title: string;
    readonly subtitle?: string;
    readonly to?: FluxTo;
    readonly entryTo?: FluxTo;
    readonly href?: string;
    readonly icon?: FluxIconName;
    readonly type?: FluxPressableType;
};

export type FluxApplicationInjection = {
    readonly activeContext: ComputedRef<FluxApplicationContextInfo | undefined>;
    readonly contexts: ComputedRef<readonly FluxApplicationContextInfo[]>;
    readonly isDesktopMenuToggleVisible: Ref<boolean>;
    readonly isMenuCollapsed: Ref<boolean>;
    readonly isMenuOpen: Ref<boolean>;
    readonly layout: Ref<FluxApplicationLayout>;
    readonly totalLevels: ComputedRef<number>;
    readonly viewIndex: Ref<number>;
    goToChild(): void;
    goToCurrent(): void;
    goToLevel(index: number): void;
    goToMain(): void;
    goToParent(): void;
    pushContext(info: FluxApplicationContextInfo): void;
    removeContext(id: symbol): void;
    updateContext(id: symbol, info: Omit<FluxApplicationContextInfo, 'id'>): void;
};

export type FluxApplicationLayout =
    | 'default'
    | 'dashboard'
    | 'full'
    | 'medium'
    | 'narrow';
