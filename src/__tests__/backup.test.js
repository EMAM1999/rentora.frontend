import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import 'fake-indexeddb/auto';
import { localDb } from '../services/localDb';
import { exportBackup, importBackup } from '../services/backup';

const seed = async () => {
  await localDb.inventory_items.add({ storeId: 1, name: 'A', updatedAt: 1 });
  await localDb.invoices.add({ storeId: 1, customerName: 'X', status: 'draft', issuedAt: 1, updatedAt: 1 });
  await localDb.invoice_items.add({ invoiceId: 1, storeId: 1, description: 'L', qty: 1, price: 10, updatedAt: 1 });
  await localDb.appointments.add({ storeId: 1, patientName: 'P', scheduledAt: 1, status: 'scheduled', updatedAt: 1 });
};

describe('backup', () => {
  beforeEach(async () => {
    await Promise.all([
      localDb.inventory_items.clear(),
      localDb.invoices.clear(),
      localDb.invoice_items.clear(),
      localDb.appointments.clear(),
    ]);
  });
  afterAll(async () => { await localDb.delete(); });

  it('exports all tables', async () => {
    await seed();
    const backup = await exportBackup();
    expect(backup.app).toBe('rentora');
    expect(backup.data.inventory_items).toHaveLength(1);
    expect(backup.data.invoices).toHaveLength(1);
    expect(backup.data.invoice_items).toHaveLength(1);
    expect(backup.data.appointments).toHaveLength(1);
  });

  it('import replaces current data', async () => {
    await seed();
    const backup = await exportBackup();

    // simulate a wipe
    await Promise.all([
      localDb.inventory_items.clear(),
      localDb.invoices.clear(),
      localDb.invoice_items.clear(),
      localDb.appointments.clear(),
    ]);

    await importBackup(backup);
    expect(await localDb.inventory_items.count()).toBe(1);
    expect(await localDb.invoices.count()).toBe(1);
    expect(await localDb.appointments.count()).toBe(1);
  });

  it('rejects non-rentora files', async () => {
    await expect(importBackup({ app: 'other' })).rejects.toThrow(/Not a Rentora/);
    await expect(importBackup(null)).rejects.toThrow(/Not a Rentora/);
  });
});