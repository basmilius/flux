import type { FluxFlowContext } from '~flux/flow/data';

type FlowKeyboardOptions = {
    readonly controller: FluxFlowContext;
    isInteractive(): boolean;
};

type FlowKeyboard = {
    onKeyDown(event: KeyboardEvent): void;
};

const PAN_STEP = 45;
const PAN_STEP_FAST = 135;

export default function useFlowKeyboard(options: FlowKeyboardOptions): FlowKeyboard {
    const {controller} = options;

    function pan(event: KeyboardEvent, dx: number, dy: number): void {
        const step = event.shiftKey ? PAN_STEP_FAST : PAN_STEP;
        controller.panBounded(dx * step, dy * step);
    }

    function onKeyDown(event: KeyboardEvent): void {
        if (!options.isInteractive() || event.target !== event.currentTarget) {
            return;
        }

        switch (event.key) {
            case 'ArrowUp':
                pan(event, 0, 1);
                break;
            case 'ArrowDown':
                pan(event, 0, -1);
                break;
            case 'ArrowLeft':
                pan(event, 1, 0);
                break;
            case 'ArrowRight':
                pan(event, -1, 0);
                break;
            case '+':
            case '=':
                controller.zoomIn();
                break;
            case '-':
                controller.zoomOut();
                break;
            case '0':
                controller.fitView();
                break;
            default:
                return;
        }

        event.preventDefault();
    }

    return {onKeyDown};
}
