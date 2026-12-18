<template>
    <FluxKanban @move="onMove">
        <FluxKanbanColumn
            v-for="column in columns"
            :key="column.id"
            :column-id="column.id"
            :label="column.label">
            <FluxKanbanItem
                v-for="card in getCards(column.id)"
                :key="card.id"
                :item-id="card.id"
                :column-id="column.id">
                <div class="card">
                    <div class="card-header">
                        <span class="card-title">{{ card.title }}</span>
                        <FluxBadge
                            :color="priorityColor(card.priority)"
                            :label="card.priority"
                            type="none"/>
                    </div>

                    <p
                        v-if="card.description"
                        class="card-description">
                        {{ card.description }}
                    </p>

                    <div
                        v-if="card.assignee"
                        class="card-footer">
                        <span class="card-assignee">{{ card.assignee }}</span>
                    </div>
                </div>
            </FluxKanbanItem>
        </FluxKanbanColumn>
    </FluxKanban>
</template>

<script
    lang="ts"
    setup>
    import { FluxBadge, FluxKanban, FluxKanbanColumn, FluxKanbanItem } from '@flux-ui/components';
    import type { FluxColor, FluxKanbanMoveEvent } from '@flux-ui/types';
    import { ref } from 'vue';

    const columns = [
        {id: 'backlog', label: 'Backlog'},
        {id: 'in-progress', label: 'In progress'},
        {id: 'review', label: 'Review'}
    ];

    const cards = ref([
        {id: 1, columnId: 'backlog', title: 'Refactor auth module', description: 'Clean up token handling and session storage.', priority: 'high', assignee: 'Alice'},
        {id: 2, columnId: 'backlog', title: 'Add dark mode', description: null, priority: 'low', assignee: null},
        {id: 3, columnId: 'in-progress', title: 'Kanban component', description: 'Build drag-and-drop kanban for the design system.', priority: 'high', assignee: 'Bob'},
        {id: 4, columnId: 'in-progress', title: 'Fix pagination bug', description: null, priority: 'medium', assignee: 'Alice'},
        {id: 5, columnId: 'review', title: 'Update color tokens', description: 'Align tokens with the new brand guide.', priority: 'medium', assignee: 'Carol'}
    ]);

    function getCards(columnId: string) {
        return cards.value.filter(card => card.columnId === columnId);
    }

    function priorityColor(priority: string): FluxColor {
        if (priority === 'high') {
            return 'danger';
        }

        if (priority === 'medium') {
            return 'warning';
        }

        return 'gray';
    }

    function onMove({itemId, toColumnId, beforeItemId}: FluxKanbanMoveEvent): void {
        const movedCard = cards.value.find(card => card.id === itemId);

        if (!movedCard) {
            return;
        }

        const updated = cards.value.filter(card => card.id !== itemId);
        movedCard.columnId = String(toColumnId);

        if (beforeItemId === undefined) {
            updated.push(movedCard);
        } else {
            const beforeIndex = updated.findIndex(card => card.id === beforeItemId);
            updated.splice(beforeIndex === -1 ? updated.length : beforeIndex, 0, movedCard);
        }

        cards.value = updated;
    }
</script>

<style scoped>
    .card {
        padding: 12px;
        background: var(--surface);
        border: 1px solid var(--surface-stroke);
        border-radius: var(--radius);
        transition: box-shadow 180ms var(--swift-out-curve);
    }

    .card:hover {
        box-shadow: 0 1px 4px rgb(0 0 0 / .08);
    }

    .card-header {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        justify-content: space-between;
    }

    .card-title {
        font-size: .875rem;
        font-weight: 500;
        color: var(--foreground);
        line-height: 1.4;
    }

    .card-description {
        margin: 6px 0 0;
        font-size: .8125rem;
        color: var(--foreground-secondary);
        line-height: 1.5;
    }

    .card-footer {
        display: flex;
        align-items: center;
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid var(--surface-stroke-muted);
    }

    .card-assignee {
        font-size: .8125rem;
        color: var(--foreground-secondary);
    }
</style>
