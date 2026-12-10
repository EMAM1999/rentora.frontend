import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import 'fake-indexeddb/auto';
import { localDb } from '../services/localDb';
import {
  listInvoicesRequest,
  createInvoiceRequest,
  updateInvoiceRequest,
  deleteInvoiceRequest,
  createInvoiceItemRequest,
  listInvoiceItemsRequest,
} from '../services/requests/Invoices';

const storeId = 7;

const call = (fn) => new Promise((resolve, reject) => {
  fn({ onSuccess: resolve, onFailure: reject });
});

describe('Invoices requests (Dexie)', () => {
  beforeEach(async () => {
    await localDb.invoices.clear();
    await localDb.invoice_items.clear();
  });
  afterAll(async () => { await localDb.delete(); });

  it('creates then lists invoices for a store', async () => {
    await call((cb) => createInvoiceRequest({ storeId, body: { customerName: 'Acme' }, ...cb }));
    const rows = await call((cb) => listInvoicesRequest({ storeId, ...cb }));
    expect(rows).toHaveLength(1);
    expect(rows[0].customerName).toBe('Acme');
  });

  it('scopes invoices by storeId', async () => {
    await call((cb) => createInvoiceRequest({ storeId: 1, body: { customerName: 'A' }, ...cb }));
    await call((cb) => createInvoiceRequest({ storeId: 2, body: { customerName: 'B' }, ...cb }));
    const rows = await call((cb) => listInvoicesRequest({ storeId: 1, ...cb }));
    expect(rows).toHaveLength(1);
    expect(rows[0].customerName).toBe('A');
  });

  it('updates invoice fields', async () => {
    let created;
    await new Promise((r) => createInvoiceRequest({ storeId, body: { customerName: 'X' }, onSuccess: (d) => { created = d; r(); } }));
    let updated;
    await new Promise((r) => updateInvoiceRequest({ id: created.id, body: { status: 'paid' }, onSuccess: (d) => { updated = d; r(); } }));
    expect(updated.status).toBe('paid');
  });

  it('deleting an invoice also deletes its items (transaction)', async () => {
    let inv;
    await new Promise((r) => createInvoiceRequest({ storeId, body: { customerName: 'X' }, onSuccess: (d) => { inv = d; r(); } }));
    await new Promise((r) => createInvoiceItemRequest({ invoiceId: inv.id, storeId, body: { description: 'Line', qty: 1, price: 10 }, onSuccess: r }));
    await new Promise((r) => createInvoiceItemRequest({ invoiceId: inv.id, storeId, body: { description: 'Line2', qty: 2, price: 5 }, onSuccess: r }));

    await new Promise((r) => deleteInvoiceRequest({ id: inv.id, onSuccess: r }));

    const items = await call((cb) => listInvoiceItemsRequest({ invoiceId: inv.id, ...cb }));
    expect(items).toHaveLength(0);

    const remaining = await localDb.invoices.where('storeId').equals(storeId).count();
    expect(remaining).toBe(0);
  });
});