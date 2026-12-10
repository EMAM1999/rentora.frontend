import Dexie from 'dexie';

export const localDb = new Dexie('rentora_local');

localDb.version(1).stores({
  // inventory items, keyed by local id, scoped by storeId
  inventory_items: '++id, storeId, name, sku, category, updatedAt',
});

export default localDb;