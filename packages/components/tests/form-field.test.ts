import { describe, expect, test } from 'bun:test';
import { createSSRApp, defineComponent, h, provide, ref } from 'vue';
import { renderToString } from 'vue/server-renderer';
import useFormFieldInjection from '../src/composable/useFormFieldInjection';
import { type FluxFormFieldInjection, FluxFormFieldInjectionKey } from '../src/data';

type Result = ReturnType<typeof useFormFieldInjection>;

async function resolve(field: FluxFormFieldInjection | null, attrs: Record<string, string> = {}): Promise<Result> {
    let result!: Result;

    const Control = defineComponent({
        setup() {
            result = useFormFieldInjection();

            return () => null;
        }
    });

    const Field = defineComponent({
        setup() {
            if (field) {
                provide(FluxFormFieldInjectionKey, field);
            }

            return () => h(Control, attrs);
        }
    });

    await renderToString(createSSRApp(Field));

    return result;
}

describe('form field injection', () => {
    test('labels a control by the element its field points to', async () => {
        const {id, isInvalid, labelledBy} = await resolve({
            id: 'cell',
            isInvalid: ref(true),
            isLabelledBy: true,
            labelId: 'header',
            registerControl: () => 'cell'
        });

        expect(id).toBe('cell');
        expect(labelledBy.value).toBe('header');
        expect(isInvalid.value).toBe(true);
    });

    test('keeps the aria-label of the control over the field label', async () => {
        const {labelledBy} = await resolve({isLabelledBy: true, labelId: 'header'}, {'aria-label': 'Remove'});

        expect(labelledBy.value).toBeUndefined();
    });

    test('leaves labelling to the label element of a regular field', async () => {
        const {isInvalid, labelledBy} = await resolve({id: 'field', labelId: 'label'});

        expect(labelledBy.value).toBeUndefined();
        expect(isInvalid.value).toBe(false);
    });
});
