<template>
    <div :class="$style.paginationBar">
        <FluxPagination
            v-if="total > perPage"
            has-arrows
            :page="page"
            :per-page="perPage"
            :total="total"
            @navigate="onNavigate"/>

        <FluxSpacer/>

        <div :class="$style.paginationBarLimit">
            <span :class="$style.paginationBarLimitDisplayingOf">
                {{ translate('flux.displayingOf', displayRange) }}
            </span>

            <FluxFormSelect
                v-model="limit"
                :class="$style.paginationBarLimitSelect"
                :options="limitOptions"/>
        </div>
    </div>
</template>

<script
    lang="ts"
    setup>
    import type { FluxFormSelectOption } from '@flux-ui/types';
    import { computed, ref, watch } from 'vue';
    import { useTranslate } from '~flux/components/composable/private';
    import FluxFormSelect from './form/FluxFormSelect.vue';
    import FluxPagination from './FluxPagination.vue';
    import FluxSpacer from './FluxSpacer.vue';
    import $style from '~flux/components/css/component/Pagination.module.scss';

    const emit = defineEmits<{
        limit: [number];
        navigate: [number];
        'update:page': [number];
        'update:perPage': [number];
    }>();

    const {
        limits = [5, 10, 25, 50, 100],
        page,
        perPage,
        total
    } = defineProps<{
        readonly limits?: number[];
        readonly page: number;
        readonly perPage: number;
        readonly total: number;
    }>();

    const limit = ref(perPage);

    const translate = useTranslate();

    const limitOptions = computed(() => limits.map<FluxFormSelectOption>(n => ({
        label: translate('flux.showN', {n}),
        value: n
    })));

    const displayRange = computed(() => ({
        from: total === 0 ? 0 : (page - 1) * perPage + 1,
        to: Math.min(total, page * perPage),
        total
    }));

    watch(limit, value => {
        if (value === perPage) {
            return;
        }

        emit('limit', value);
        emit('update:perPage', value);
    });

    watch(() => perPage, value => limit.value = value, {immediate: true});

    function onNavigate(target: number): void {
        emit('navigate', target);
        emit('update:page', target);
    }
</script>
