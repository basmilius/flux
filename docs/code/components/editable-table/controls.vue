<template>
    <FluxPane>
        <FluxEditableTable>
            <template #header>
                <FluxTableRow>
                    <FluxTableHeader :width="180">Control</FluxTableHeader>
                    <FluxTableHeader :min-width="300">Value</FluxTableHeader>
                </FluxTableRow>
            </template>

            <FluxTableRow>
                <FluxTableCell>Text area</FluxTableCell>
                <FluxTableCell>
                    <FluxFormTextArea v-model="notes"/>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Tags input</FluxTableCell>
                <FluxTableCell>
                    <FluxFormTagsInput v-model="tags"/>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Number input</FluxTableCell>
                <FluxTableCell>
                    <FluxFormNumberInput
                        v-model="capacity"
                        :min="0"/>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Combobox</FluxTableCell>
                <FluxTableCell>
                    <FluxFormCombobox
                        v-model="color"
                        :options="colors"/>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Tree view select</FluxTableCell>
                <FluxTableCell>
                    <FluxFormTreeViewSelect
                        v-model="category"
                        :options="categories"/>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Time zone picker</FluxTableCell>
                <FluxTableCell>
                    <FluxFormTimeZonePicker v-model="timeZone"/>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Date and time</FluxTableCell>
                <FluxTableCell>
                    <FluxFormDateTimeInput v-model="startsAt"/>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Date range</FluxTableCell>
                <FluxTableCell>
                    <FluxFormDateRangeInput v-model="period"/>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Checkbox</FluxTableCell>
                <FluxTableCell>
                    <FluxFormCheckbox v-model="isChecked"/>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Rating</FluxTableCell>
                <FluxTableCell>
                    <FluxFormRating v-model="rating"/>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Quantity selector</FluxTableCell>
                <FluxTableCell>
                    <FluxQuantitySelector
                        v-model="quantity"
                        aria-label="Quantity"/>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Segmented control</FluxTableCell>
                <FluxTableCell>
                    <FluxSegmentedControl
                        v-model="view"
                        size="small">
                        <FluxSegmentedControlItem
                            label="List"
                            value="list"/>
                        <FluxSegmentedControlItem
                            label="Grid"
                            value="grid"/>
                    </FluxSegmentedControl>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Button</FluxTableCell>
                <FluxTableCell>
                    <FluxSecondaryButton label="Generate code"/>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Inline content</FluxTableCell>
                <FluxTableCell :content-gap="9">
                    <FluxBadge label="Draft"/>
                    <FluxAvatar
                        fallback-initials="MV"
                        :size="24"/>
                    <FluxLink
                        href="#"
                        label="Open"/>
                </FluxTableCell>
            </FluxTableRow>

            <FluxTableRow>
                <FluxTableCell>Slider</FluxTableCell>
                <FluxTableCell>
                    <FluxFormSlider
                        v-model="volume"
                        :max="100"
                        :min="0"/>
                </FluxTableCell>
            </FluxTableRow>
        </FluxEditableTable>
    </FluxPane>
</template>

<script
    setup
    lang="ts">
    import { FluxAvatar, FluxBadge, FluxEditableTable, FluxFormCheckbox, FluxFormCombobox, FluxFormDateRangeInput, FluxFormDateTimeInput, FluxFormNumberInput, FluxFormRating, FluxFormSlider, FluxFormTagsInput, FluxFormTextArea, FluxFormTimeZonePicker, FluxFormTreeViewSelect, FluxLink, FluxPane, FluxQuantitySelector, FluxSecondaryButton, FluxSegmentedControl, FluxSegmentedControlItem, FluxTableCell, FluxTableHeader, FluxTableRow } from '@flux-ui/components';
    import { DateTime } from 'luxon';
    import { ref } from 'vue';

    const colors = [
        {label: 'Red', value: 'red'},
        {label: 'Green', value: 'green'},
        {label: 'Blue', value: 'blue'}
    ];

    const categories = [
        {id: 1, label: 'Food', children: [{id: 2, label: 'Breakfast'}, {id: 3, label: 'Dinner'}]},
        {id: 4, label: 'Drinks'}
    ];

    const today = DateTime.now().startOf('day');

    const notes = ref('Doors open half an hour early.');
    const tags = ref(['vip', 'press']);
    const capacity = ref<number | null>(120);
    const color = ref<string | null>('green');
    const category = ref<number | null>(2);
    const timeZone = ref<string | null>('Europe/Amsterdam');
    const startsAt = ref<DateTime | null>(today.set({hour: 19}));
    const period = ref<[DateTime, DateTime] | null>([today, today.plus({days: 6})]);
    const isChecked = ref<boolean | null>(true);
    const rating = ref<number | null>(4);
    const quantity = ref(2);
    const view = ref('list');
    const volume = ref(60);
</script>
