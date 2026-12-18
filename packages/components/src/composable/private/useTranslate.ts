import { createTranslate } from '@flux-ui/internals';
import { english, type FluxTranslate } from '~flux/components/data';

const translate = createTranslate(english);

export default (): FluxTranslate => translate();
