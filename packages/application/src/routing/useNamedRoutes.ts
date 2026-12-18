import { computed, type ComputedRef, type Ref, unref } from 'vue';
import type { RouteRecordNormalized } from 'vue-router';
import useRoute from './useRoute';

/**
 * Returns every matched route record that has the named view, where vue-router only renders the deepest one.
 * The list is empty when the app has no router.
 */
export default function (nameRef: Ref<string> | string): ComputedRef<NamedRouteMatch[]> {
    const route = useRoute();

    return computed(() => {
        if (!route) {
            return [];
        }

        const name = unref(nameRef);
        const matches: NamedRouteMatch[] = [];

        route.matched.forEach((record, depth) => {
            if (!record.components || !(name in record.components)) {
                return;
            }

            matches.push({depth, record});
        });

        return matches;
    });
}

export type NamedRouteMatch = {
    readonly depth: number;
    readonly record: RouteRecordNormalized;
};
