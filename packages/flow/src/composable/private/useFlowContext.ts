import { inject } from 'vue';
import { type FluxFlowContext, FluxFlowInjectionKey } from '~flux/flow/data';

export default function useFlowContext(): FluxFlowContext {
    const context = inject(FluxFlowInjectionKey);

    if (!context) {
        throw new Error('A flow component must be used within a <FluxFlow>.');
    }

    return context;
}
