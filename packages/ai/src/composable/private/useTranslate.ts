import { createTranslate } from '@flux-ui/internals';
import { english, type FluxAiTranslate } from '~flux/ai/data';

const translate = createTranslate(english);

export default function useTranslate(): FluxAiTranslate {
    return translate();
}
