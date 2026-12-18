import { inject } from 'vue';
import { type Router, routerKey } from 'vue-router';

/**
 * Returns `null` in an app without a router, where vue-router's own `useRouter` returns `undefined`.
 */
export default function (): Router | null {
    return inject(routerKey, null);
}
