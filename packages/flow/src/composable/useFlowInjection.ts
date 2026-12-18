import { inject } from 'vue';
import { type FluxFlowController, FluxFlowInjectionKey } from '~flux/flow/data';
import { toFlowController } from './private';

/**
 * Reads the controller of the surrounding `FluxFlow`: the reactive viewport,
 * the measured nodes and the imperative viewport methods (`fitView`, `zoomIn`,
 * `zoomOut`, ...) so consumers can build their own controls on top of a flow.
 */
export default function useFlowInjection(): FluxFlowController {
    const context = inject(FluxFlowInjectionKey);

    if (!context) {
        throw new Error('useFlowInjection() must be called within a <FluxFlow>.');
    }

    return toFlowController(context);
}
