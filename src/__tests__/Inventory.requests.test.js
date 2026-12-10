import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import 'fake-indexeddb/auto';
import { localDb } from '../services/localDb';
import {
    listInventoryItemsRequest,
    createInventoryItemRequest,
    updateInventoryItemRequest,
    deleteInventoryItemRequest,
} from '../services/requests/Inventory';

const storeId = 42;

describe('Inventory requests (Dexie)', () => {
    beforeEach(async () => {
        await localDb.inventory_items.clear();
    });
    afterAll(async () => {
        await localDb.delete();
    });

    it('create then list', async () => {
        let created;
        await new Promise((res) => {
            createInventoryItemRequest({
                storeId,
                body: { name: 'Widget', sku: 'W-1', price: 10, stock: 5 },
                onSuccess: (d) => { created = d; res(); },
                onFailure: (e) => { throw e; },
            });
        });
        expect(created.name).toBe('Widget');

        let rows;
        await new Promise((res) => {
            listInventoryItemsRequest({ storeId, onSuccess: (r) => { rows = r; res(); } });
        });
        expect(rows).toHaveLength(1);
    });

    it('update modifies item', async () => {
        let created;
        await new Promise((res) => {
            createInventoryItemRequest({ storeId, body: { name: 'A' }, onSuccess: (d) => { created = d; res(); } });
        });
        let updated;
        await new Promise((res) => {
            updateInventoryItemRequest({ id: created.id, body: { name: 'B' }, onSuccess: (d) => { updated = d; res(); } });
        });
        expect(updated.name).toBe('B');
    });

    it('delete removes item', async () => {
        let created;
        await new Promise((res) => {
            createInventoryItemRequest({ storeId, body: { name: 'A' }, onSuccess: (d) => { created = d; res(); } });
        });
        await new Promise((res) => {
            deleteInventoryItemRequest({ id: created.id, onSuccess: res });
        });
        const count = await localDb.inventory_items.count();
        expect(count).toBe(0);
    });

    it('items are scoped by storeId', async () => {
        await new Promise((res) => createInventoryItemRequest({ storeId: 1, body: { name: 'X' }, onSuccess: res }));
        await new Promise((res) => createInventoryItemRequest({ storeId: 2, body: { name: 'Y' }, onSuccess: res }));
        let rows;
        await new Promise((res) => listInventoryItemsRequest({ storeId: 1, onSuccess: (r) => { rows = r; res(); } }));
        expect(rows).toHaveLength(1);
        expect(rows[0].name).toBe('X');
    });
});