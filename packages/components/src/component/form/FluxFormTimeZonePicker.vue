<template>
    <FluxFormSelect
        v-model="modelValue"
        :auto-focus="autoFocus"
        :disabled="disabled"
        :error="error"
        :is-condensed="isCondensed"
        :is-loading="isLoading"
        :is-readonly="isReadonly"
        is-searchable
        :is-secondary="isSecondary"
        :options="options"
        :placeholder="placeholder"/>
</template>

<script
    lang="ts"
    setup>
    import { upperFirst } from '@basmilius/utils';
    import type { FluxFormInputBaseProps, FluxFormSelectEntry } from '@flux-ui/types';
    import { computed, onMounted, ref, toRef } from 'vue';
    import { useDisabled } from '~flux/components/composable';
    import { useTranslate } from '~flux/components/composable/private';
    import type { FluxTranslation } from '~flux/components/data';
    import { TIME_ZONE_GROUP_ORDER, TIME_ZONES } from '~flux/components/data/timeZones';
    import FluxFormSelect from './FluxFormSelect.vue';

    const modelValue = defineModel<string | null>({
        default: null
    });

    const {
        disabled: componentDisabled
    } = defineProps<Omit<FluxFormInputBaseProps, 'name'>>();

    const isMounted = ref(false);

    const disabled = useDisabled(toRef(() => componentDisabled));
    const translate = useTranslate();

    const options = computed<FluxFormSelectEntry[]>(() => {
        // The server has no navigator, and hydration needs the same empty list in the browser.
        if (!isMounted.value) {
            return [];
        }

        const groups: Record<string, FluxFormSelectEntry[]> = {};
        const options: FluxFormSelectEntry[] = [];

        for (const timeZone of TIME_ZONES) {
            const timeZoneOptions = Intl.DateTimeFormat(navigator.language, {timeZone}).resolvedOptions();
            const offsetPart = new Intl.DateTimeFormat(navigator.language, {timeZone, timeZoneName: 'longOffset'}).formatToParts().find(part => part.type === 'timeZoneName')?.value ?? '';

            // Some Intl implementations omit the GMT/UTC prefix.
            const timeZoneOffset = offsetPart.replace(/^(GMT|UTC)/, '');

            const label = timeZoneOptions.timeZone
                .replaceAll('_', ' ')
                .replaceAll('/', ' / ');

            let group = 'flux.timezoneOther';

            if (label.includes('/')) {
                group = `flux.timezone${upperFirst(label.split('/')[0].trim().toLowerCase())}`;
            }

            groups[group] ??= [];

            if (groups[group].find(option => option.label === label)) {
                continue;
            }

            groups[group].push({
                command: timeZoneOffset,
                label,
                value: timeZone
            });
        }

        const sortedGroups = Object.fromEntries(
            Object.entries(groups)
                .sort(([a], [b]) => {
                    const indexA = TIME_ZONE_GROUP_ORDER.indexOf(a as FluxTranslation);
                    const indexB = TIME_ZONE_GROUP_ORDER.indexOf(b as FluxTranslation);

                    if (indexA > indexB) {
                        return 1;
                    }

                    if (indexB > indexA) {
                        return -1;
                    }

                    return 0;
                })
        );

        for (const group in sortedGroups) {
            const groupOptions = sortedGroups[group].sort(({label: labelA}, {label: labelB}) => labelA.localeCompare(labelB));

            options.push({
                label: translate(group as FluxTranslation)
            });

            groupOptions.forEach(option => options.push(option));
        }

        return options;
    });

    onMounted(() => {
        isMounted.value = true;
    });
</script>
