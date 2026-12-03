import { describe, expect, test } from 'bun:test';
import { buildDragBlocks, type DragRow, siblingBlocks } from '../src/composable/private/useTableDrag';

const TREE: DragRow<string>[] = [
    {row: 'fruit', id: 'fruit'},
    {row: 'apple', id: 'apple', group: 'product'},
    {row: 'apple-size'},
    {row: 'pear', id: 'pear', group: 'product'},
    {row: 'vegetables', id: 'vegetables'},
    {row: 'leek', id: 'leek', group: 'product'},
    {row: 'onion', id: 'onion', group: 'product'}
];

function rowsOf(blocks: ReturnType<typeof buildDragBlocks<string>>, id: string): string[] | undefined {
    return blocks.find(block => block.id === id)?.rows;
}

function siblingIdsOf(id: string): (string | number)[] {
    return siblingBlocks(buildDragBlocks(TREE), id).map(block => block.id);
}

describe('table drag', () => {
    test('a row without drag id belongs to the block above it, as before drag groups', () => {
        const blocks = buildDragBlocks<string>([
            {row: 'orphan'},
            {row: 'a', id: 'a'},
            {row: 'a-child'},
            {row: 'b', id: 'b'}
        ]);

        expect(blocks.map(block => block.id)).toEqual(['a', 'b']);
        expect(rowsOf(blocks, 'a')).toEqual(['a', 'a-child']);
        expect(rowsOf(blocks, 'b')).toEqual(['b']);
        expect(siblingBlocks(blocks, 'b').map(block => block.id)).toEqual(['a', 'b']);
    });

    test('a parent block carries its nested groups and their rows', () => {
        const blocks = buildDragBlocks(TREE);

        expect(rowsOf(blocks, 'fruit')).toEqual(['fruit', 'apple', 'apple-size', 'pear']);
        expect(rowsOf(blocks, 'apple')).toEqual(['apple', 'apple-size']);
        expect(rowsOf(blocks, 'pear')).toEqual(['pear']);
        expect(rowsOf(blocks, 'vegetables')).toEqual(['vegetables', 'leek', 'onion']);
    });

    test('siblings share their group and their parent', () => {
        expect(siblingIdsOf('fruit')).toEqual(['fruit', 'vegetables']);
        expect(siblingIdsOf('apple')).toEqual(['apple', 'pear']);
        expect(siblingIdsOf('onion')).toEqual(['leek', 'onion']);
        expect(siblingIdsOf('unknown')).toEqual([]);
    });

    test('a group name only has to be unique within its parent', () => {
        const blocks = buildDragBlocks<string>([
            {row: 'fruit', id: 'fruit', group: 'category'},
            {row: 'apple', id: 'apple', group: 'fruit-products'},
            {row: 'vegetables', id: 'vegetables', group: 'category'},
            {row: 'leek', id: 'leek', group: 'vegetable-products'}
        ]);

        expect(siblingBlocks(blocks, 'vegetables').map(block => block.id)).toEqual(['fruit', 'vegetables']);
        expect(siblingBlocks(blocks, 'leek').map(block => block.id)).toEqual(['leek']);
        expect(rowsOf(blocks, 'fruit')).toEqual(['fruit', 'apple']);
    });
});
