import { defineComponent } from 'vue';

export const PassThrough = defineComponent({
    // Without this, Vue warns about attrs on the fragment root.
    inheritAttrs: false,

    setup(_, {slots}) {
        return () => slots.default?.() ?? null;
    }
});
