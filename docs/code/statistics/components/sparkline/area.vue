<template>
    <div style="width: 100%; max-width: 240px">
        <FluxStatisticsSparkline
            variant="area"
            color="success"
            :data="data"/>
    </div>
</template>

<script
    setup
    lang="ts">
    import { FluxStatisticsSparkline } from '@flux-ui/statistics';

    const data = [180, 210, 240, 220, 280, 310, 290, 340, 360, 400];
</script>
