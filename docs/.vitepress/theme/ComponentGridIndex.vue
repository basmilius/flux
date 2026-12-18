<template>
    <ComponentGrid>
        <ComponentGridItem
            v-for="component in components"
            :key="component.link"
            :title="component.text"
            :url="component.link"/>
    </ComponentGrid>
</template>

<script
    lang="ts"
    setup>
    import { computed } from 'vue';
    import navigation, { type SidebarItem } from '../component-navigation';
    import ComponentGrid from './ComponentGrid.vue';
    import ComponentGridItem from './ComponentGridItem.vue';

    type Card = {
        readonly text: string;
        readonly link: string;
    };

    const {category, parent} = defineProps<{
        readonly category?: string;
        readonly parent?: string;
    }>();

    // A family keeps the order of the sidebar, a category is sorted by title.
    const components = computed(() => parent
        ? collectFamily(parent)
        : collect(navigation, !category).toSorted((a, b) => a.text.localeCompare(b.text)));

    function collectFamily(link: string): Card[] {
        const family = findItem(navigation, link);

        if (!family?.items) {
            return [];
        }

        return collect(family.items, true, family, family);
    }

    // Cards whose direct parent is the scope get their own title, deeper ones "Parent / Title".
    function collect(items: SidebarItem[], matched: boolean, parentItem?: SidebarItem, scope?: SidebarItem): Card[] {
        const cards: Card[] = [];

        for (const item of items) {
            const isScope = !matched && item.text === category;
            const isMatch = matched || isScope;

            if (item.items) {
                // A parent without a parent of its own is a category, which has no card.
                if (parentItem && item.link && (!category || isMatch)) {
                    cards.push({text: item.text ?? '', link: item.link});
                }

                cards.push(...collect(item.items, isMatch, item, isScope ? item : scope));
            } else if (item.link && parentItem && (!category || matched)) {
                const prefixed = !!parentItem && parentItem !== scope;
                const text = prefixed ? `${parentItem!.text} / ${item.text}` : item.text ?? '';

                cards.push({text, link: item.link});
            }
        }

        return cards;
    }

    function findItem(items: SidebarItem[], link: string): SidebarItem | undefined {
        for (const item of items) {
            if (item.link === link) {
                return item;
            }

            const found = item.items ? findItem(item.items, link) : undefined;

            if (found) {
                return found;
            }
        }

        return undefined;
    }
</script>
