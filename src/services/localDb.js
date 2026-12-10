import Dexie from 'dexie';

export const localDb = new Dexie('rentora_local');

localDb.version(1).stores({
  inventory_items: '++id, storeId, name, sku, category, updatedAt',
});

localDb.version(2).stores({
  inventory_items: '++id, storeId, name, sku, category, updatedAt',
  invoice_items:   '++id, invoiceId, storeId, description, qty, price, updatedAt',
  invoices:        '++id, storeId, customerName, status, issuedAt, updatedAt',
  appointments:    '++id, storeId, patientName, scheduledAt, status, updatedAt',
  students:        '++id, storeId, name, group, status, updatedAt',
});

export default localDb;