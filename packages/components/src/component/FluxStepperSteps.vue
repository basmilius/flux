<template>
    <div
        :class="$style.stepperSteps"
        :style="{
            '--progress': progress
        }">
        <template
            v-for="(step, index) of amount"
            :key="step">
            <button
                :class="clsx(
                    $style.stepperStepsItem,
                    current > index && $style.stepperStepsItemComplete,
                    current === index && $style.stepperStepsItemCurrent,
                    current < index && $style.stepperStepsItemIdle
                )"
                type="button"
                :aria-current="current === index ? 'step' : undefined"
                :aria-label="translate('flux.stepOfTotal', {step, total: amount})"
                @click="activate(index)">
                <FluxFadeTransition>
                    <FluxIcon
                        v-if="current > index"
                        name="check"
                        :size="12"/>

                    <span v-else>
                        {{ step }}
                    </span>
                </FluxFadeTransition>
            </button>
        </template>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { clsx } from 'clsx';
    import { computed } from 'vue';
    import { useTranslate } from '~flux/components/composable/private';
    import { FluxFadeTransition } from '~flux/components/transition';
    import FluxIcon from './FluxIcon.vue';
    import $style from '~flux/components/css/component/Stepper.module.scss';

    const emit = defineEmits<{
        activate: [number];
    }>();

    const {
        amount,
        current
    } = defineProps<{
        readonly amount: number;
        readonly current: number;
    }>();

    const translate = useTranslate();

    const progress = computed(() => amount <= 1 ? 1 : current / (amount - 1));

    function activate(index: number): void {
        emit('activate', index);
    }
</script>
