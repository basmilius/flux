<template>
    <FluxPane style="width: 330px">
        <FluxDatePicker
            v-model="dates"
            range-mode="range"/>
    </FluxPane>
</template>

<script
    lang="ts"
    setup>
    import { FluxDatePicker, FluxPane } from '@flux-ui/components';
    import { DateTime } from 'luxon';
    import { ref } from 'vue';

    const dates = ref<[DateTime, DateTime]>([
        DateTime.now().minus({days: 1}).startOf('day'),
        DateTime.now().plus({days: 1}).endOf('day')
    ]);
</script>
