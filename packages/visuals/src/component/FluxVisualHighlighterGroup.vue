<template>
    <span :class="$style.highlighterGroup">
        <slot/>
    </span>
</template>

<script
    lang="ts"
    setup>
    import type { FluxVisualHighlighterGroupProps } from '@flux-ui/types';
    import { useHighlighterGroup } from '~flux/visuals/composable/private';
    import $style from '~flux/visuals/css/component/Highlighter.module.scss';

    // An explicit undefined, because Vue turns an absent boolean prop into false.
    const props = withDefaults(defineProps<FluxVisualHighlighterGroupProps>(), {isMultiline: undefined});

    defineSlots<{
        default(): any;
    }>();

    useHighlighterGroup(props);
</script>
