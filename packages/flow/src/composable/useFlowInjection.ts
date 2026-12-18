import { inject } from 'vue';
import { type FluxFlowController, FluxFlowInjectionKey } from '~flux/flow/data';
import { toFlowController } from './private';

/**
 * Reads the controller of the surrounding `FluxFlow`. It has the reactive
 * viewport, the measured nodes and the methods that move the viewport. Throws
 * outside a `FluxFlow`.
 */
export default function useFlowInjection(): FluxFlowController {
    const context = inject(FluxFlowInjectionKey);

    if (!context) {
        throw new Error('useFlowInjection() must be called within a <FluxFlow>.');
    }

    return toFlowController(context);
}
