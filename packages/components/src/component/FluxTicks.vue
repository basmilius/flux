<template>
    <div :class="$style.ticks">
        <template
            v-for="tick of ticks"
            :key="tick">
            <div
                :class="$style.tickLarge"
                :style="{
                    '--position': (tick - lower) / (upper - lower)
                }">
                <span>{{ tick }}</span>
            </div>
        </template>

        <template
            v-for="tick of smallTicks"
            :key="tick">
            <div
                :class="$style.tickSmall"
                :style="{
                    '--position': (tick - lower) / (upper - lower)
                }"/>
        </template>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { generateStepTicks } from '@basmilius/utils';
    import { computed } from 'vue';
    import $style from '~flux/components/css/component/primitive/Slider.module.scss';

    const {
        lower,
        upper
    } = defineProps<{
        readonly lower: number;
        readonly upper: number;
    }>();

    const ticks = computed(() => generateStepTicks(lower, upper, 5));
    const smallTicks = computed(() => generateStepTicks(lower, upper, 50, true).filter(tick => !ticks.value.includes(tick)));
</script>
