import type { FluxIconName, FluxIconStyle } from '@flux-ui/types';
import type { IconDefinition, IconPathData } from '@fortawesome/fontawesome-common-types';
import { reactive, shallowReactive, type ShallowReactive } from 'vue';

export type FluxIconDefinition = [number, number, string[], string, IconPathData];
export type FluxIconRegistry = Partial<{ [key in FluxIconName]: FluxIconDefinition; }>;
export type FluxIconDefinitions = Record<string, IconDefinition>;

export type FluxIconRenderMode = 'svg' | 'font';

export type FluxIconConfig = {
    renderMode: FluxIconRenderMode;
    defaultStyle: FluxIconStyle;
    styleOverrides: Partial<Record<FluxIconName, FluxIconStyle>>;
};

export type FluxConfigureIconsOptions = {
    readonly renderMode?: FluxIconRenderMode;
    readonly defaultStyle?: FluxIconStyle;
    readonly styleOverrides?: Partial<Record<FluxIconName, FluxIconStyle>>;
    readonly icons?: FluxIconDefinitions | readonly IconDefinition[];
};

export const iconRegistry: ShallowReactive<FluxIconRegistry> = shallowReactive({});

export const iconConfig: FluxIconConfig = reactive({
    renderMode: 'svg',
    defaultStyle: 'solid',
    styleOverrides: {}
});

export function configureIcons(options: FluxConfigureIconsOptions): void {
    if (options.renderMode) {
        iconConfig.renderMode = options.renderMode;
    }

    if (options.defaultStyle) {
        iconConfig.defaultStyle = options.defaultStyle;
    }

    if (options.styleOverrides) {
        Object.assign(iconConfig.styleOverrides, options.styleOverrides);
    }

    if (options.icons) {
        registerIcons(options.icons);
    }
}

export function getIcon(name: FluxIconName): FluxIconDefinition | undefined {
    return iconRegistry[name];
}

function registerIcons(icons: FluxIconDefinitions | readonly IconDefinition[]): void {
    Object.values(icons).forEach((definition: IconDefinition) => {
        if (!definition) {
            return;
        }

        const {icon, iconName} = definition;
        iconRegistry[iconName as FluxIconName] = icon;

        if (Array.isArray(icon[2])) {
            icon[2].forEach((alias: string) => {
                iconRegistry[alias as FluxIconName] = icon;
            });
        }
    });
}
