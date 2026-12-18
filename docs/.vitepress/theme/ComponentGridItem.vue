<template>
    <a
        :class="$style.componentGridItem"
        :href="url">
        <div
            :class="$style.componentGridItemPreview"
            v-html="preview"/>

        <strong>{{ title }}</strong>
        <p v-if="description">{{ description }}</p>
    </a>
</template>

<script
    lang="ts"
    setup>
    import { computed } from 'vue';

    const {url} = defineProps<{
        readonly title: string;
        readonly description?: string;
        readonly url: string;
    }>();

    // Inlined instead of loaded through <img>, so the --pv-* colors follow the docs theme.
    const PREVIEWS = import.meta.glob<string>('./previews/*.svg', {query: '?raw', import: 'default', eager: true});

    const preview = computed(() => PREVIEWS[`./previews/${previewName(url)}.svg`] ?? PREVIEWS['./previews/blank.svg']);

    function previewName(link: string): string {
        return link
            .replace(/^\/components\//, '')
            .replace(/\/$/, '')
            .replaceAll('/', '-');
    }
</script>

<style
    lang="scss"
    module>
    a.componentGridItem {
        display: flex;
        flex-flow: column;
        gap: 12px;
        color: var(--vp-c-text-1);
        font-size: .9rem;

        &:hover {
            color: var(--vp-c-brand-1);
        }
    }

    .componentGridItemPreview svg {
        display: block;
        aspect-ratio: 5 / 3;
        height: auto;
        width: 100%;
        border-radius: 4% / 6.667%;
    }
</style>
