<template>
    <FluxPane>
        <FluxTable is-hoverable>
            <FluxTableRow
                v-for="person in dataSet"
                :key="person.id"
                :href="`#person-${person.id}`"
                :link-label="person.name">
                <FluxTableCell content-direction="column">
                    <strong>{{ person.name }}</strong>
                    <small>{{ person.email }}</small>
                </FluxTableCell>

                <FluxTableCell
                    :href="`#person-${person.id}-orders`"
                    :link-label="`Orders of ${person.name}`">
                    {{ person.orders }} orders
                </FluxTableCell>

                <FluxTableCell>
                    <FluxTableActions>
                        <FluxSecondaryButton
                            label="Email"
                            @click="onEmail(person)"/>
                    </FluxTableActions>
                </FluxTableCell>
            </FluxTableRow>
        </FluxTable>
    </FluxPane>
</template>

<script
    lang="ts"
    setup>
    import { faker } from '@faker-js/faker';
    import { FluxPane, FluxSecondaryButton, FluxTable, FluxTableActions, FluxTableCell, FluxTableRow, showSnackbar } from '@flux-ui/components';
    import { computed } from 'vue';

    type Person = {
        readonly id: number;
        readonly name: string;
        readonly email: string;
        readonly orders: number;
    };

    // Seeded per data set: these docs are prerendered and the faker instance is shared
    // between the examples on a page, so unseeded data would differ from the server's.
    const dataSet = computed<Person[]>(() => {
        faker.seed(1205);

        return Array(3)
            .fill(null)
            .map((_, index) => ({
                id: index,
                name: faker.person.fullName(),
                email: faker.internet.email(),
                orders: faker.number.int({min: 1, max: 40})
            }));
    });

    function onEmail(person: Person): void {
        showSnackbar({
            color: 'info',
            icon: 'paper-plane',
            message: `Composing an email to ${person.email}.`
        });
    }
</script>
