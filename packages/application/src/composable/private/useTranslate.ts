import { createTranslate } from '@flux-ui/internals';
import { english, type FluxApplicationTranslate } from '~flux/application/data';

const translate = createTranslate(english);

export default function useTranslate(): FluxApplicationTranslate {
    return translate();
}
