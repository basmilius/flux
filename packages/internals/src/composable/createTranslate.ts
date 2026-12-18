import { useI18n } from 'vue-i18n';

export type TranslateParams = Record<string, string | number>;

export type TranslateFunction<K extends string> = (key: K | (string & {}), params?: TranslateParams) => string;

/**
 * Builds the composable a package uses to translate its own strings. A key comes from the vue-i18n
 * messages of the app, or from the English dictionary of the package when the app has no message for it.
 */
export function createTranslate<T extends Record<string, string>>(english: T = {} as T): () => TranslateFunction<keyof T & string> {
    return () => {
        const {t, te} = useI18n({useScope: 'global'});

        return (key, params) => {
            if (te(key)) {
                return t(key, params ?? {});
            }

            return interpolate(english[key as keyof T] ?? key, params);
        };
    };
}

function interpolate(translation: string, params?: TranslateParams): string {
    for (const name in params) {
        translation = translation.replaceAll(`{${name}}`, params[name].toString());
    }

    return translation;
}
