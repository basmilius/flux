import { inject } from 'vue';
import { type RouteLocationNormalizedLoaded, routeLocationKey } from 'vue-router';

/**
 * Returns `null` in an app without a router, where vue-router's own `useRoute` returns `undefined`.
 */
export default function (): RouteLocationNormalizedLoaded | null {
    return inject(routeLocationKey, null);
}
