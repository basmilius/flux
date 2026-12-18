import { createTranslate } from '@flux-ui/internals';
import { english, type FluxFlowTranslate } from '~flux/flow/data';

const translate = createTranslate(english);

export default function useTranslate(): FluxFlowTranslate {
    return translate();
}
