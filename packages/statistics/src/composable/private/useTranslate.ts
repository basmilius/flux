import { createTranslate } from '@flux-ui/internals';
import type { Translator } from '~flux/statistics/util';

const translate = createTranslate();

/**
 * Translates a series, slice or axis name with the messages of the app.
 * A name without a message comes back unchanged.
 */
export default function useTranslate(): Translator {
    return translate();
}
