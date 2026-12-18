import { type MaybeRefOrGetter, onScopeDispose, ref, type Ref, toValue, watch } from 'vue';
import { FOCUS_TRAP_LOCKS, isSSR } from '../util';

let lockId = 0;

export default function (isActive: MaybeRefOrGetter<boolean> = true): Ref<boolean> {
    const id = `focus-trap-${++lockId}`;
    const enabled = ref(false);

    if (isSSR) {
        return enabled;
    }

    // The lock joins the stack when it becomes active, so the stack follows the order in which
    // traps open instead of the order in which their components mount. A sync flush settles
    // `enabled` before any pre-flush watcher reads it.
    watch(() => toValue(isActive), isActive => {
        if (isActive) {
            FOCUS_TRAP_LOCKS.add(id, isEnabled => enabled.value = isEnabled);
        } else {
            FOCUS_TRAP_LOCKS.remove(id);
        }
    }, {flush: 'sync', immediate: true});

    onScopeDispose(() => FOCUS_TRAP_LOCKS.remove(id));

    return enabled;
}
