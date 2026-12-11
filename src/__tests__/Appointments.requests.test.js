import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import 'fake-indexeddb/auto';
import { localDb } from '../services/localDb';
import {
  listAppointmentsRequest,
  createAppointmentRequest,
  updateAppointmentRequest,
  deleteAppointmentRequest,
} from '../services/requests/Appointments';

const storeId = 42;

const call = (fn) => new Promise((resolve, reject) => {
  fn({ onSuccess: resolve, onFailure: reject });
});

describe('Appointments requests (Dexie)', () => {
  beforeEach(async () => { await localDb.appointments.clear(); });
  afterAll(async () => { await localDb.delete(); });

  it('creates and lists appointments scoped by store', async () => {
    await call((cb) => createAppointmentRequest({
      storeId, body: { patientName: 'A', scheduledAt: 2000 }, ...cb,
    }));
    await call((cb) => createAppointmentRequest({
      storeId, body: { patientName: 'B', scheduledAt: 1000 }, ...cb,
    }));
    const rows = await call((cb) => listAppointmentsRequest({ storeId, ...cb }));
    expect(rows).toHaveLength(2);
    // sorted ascending by scheduledAt
    expect(rows[0].patientName).toBe('B');
    expect(rows[1].patientName).toBe('A');
  });

  it('scopes by storeId', async () => {
    await call((cb) => createAppointmentRequest({ storeId: 1, body: { patientName: 'X' }, ...cb }));
    await call((cb) => createAppointmentRequest({ storeId: 2, body: { patientName: 'Y' }, ...cb }));
    const rows = await call((cb) => listAppointmentsRequest({ storeId: 1, ...cb }));
    expect(rows).toHaveLength(1);
    expect(rows[0].patientName).toBe('X');
  });

  it('updates the status', async () => {
    let created;
    await new Promise((r) => createAppointmentRequest({
      storeId, body: { patientName: 'A' }, onSuccess: (d) => { created = d; r(); },
    }));
    let updated;
    await new Promise((r) => updateAppointmentRequest({
      id: created.id, body: { status: 'completed' }, onSuccess: (d) => { updated = d; r(); },
    }));
    expect(updated.status).toBe('completed');
  });

  it('delete removes the record', async () => {
    let created;
    await new Promise((r) => createAppointmentRequest({
      storeId, body: { patientName: 'A' }, onSuccess: (d) => { created = d; r(); },
    }));
    await new Promise((r) => deleteAppointmentRequest({ id: created.id, onSuccess: r }));
    const count = await localDb.appointments.count();
    expect(count).toBe(0);
  });
});