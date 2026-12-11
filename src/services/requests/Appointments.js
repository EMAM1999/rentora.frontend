import { localDb } from '../localDb';

const now = () => Date.now();

export const listAppointmentsRequest = ({ storeId, setIsLoading, setData, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  localDb.appointments
    .where('storeId').equals(storeId)
    .toArray()
    .then((rows) => {
      const sorted = rows.sort((a, b) => (a.scheduledAt || 0) - (b.scheduledAt || 0));
      setData?.(sorted);
      onSuccess?.(sorted);
    })
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};

export const createAppointmentRequest = ({ storeId, body, setIsLoading, setData, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  const payload = {
    storeId,
    patientName: body.patientName?.trim() || '',
    phone: body.phone?.trim() || '',
    scheduledAt: body.scheduledAt ?? null,
    status: body.status || 'scheduled',
    notes: body.notes || '',
    updatedAt: now(),
  };
  localDb.appointments
    .add(payload)
    .then(async (id) => {
      const created = await localDb.appointments.get(id);
      setData?.(created);
      onSuccess?.(created);
    })
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};

export const updateAppointmentRequest = ({ id, body, setIsLoading, setData, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  const patch = { ...body, updatedAt: now() };
  // strip undefined so Dexie does not clobber fields
  Object.keys(patch).forEach((k) => patch[k] === undefined && delete patch[k]);
  localDb.appointments
    .update(id, patch)
    .then(async () => {
      const updated = await localDb.appointments.get(id);
      setData?.(updated);
      onSuccess?.(updated);
    })
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};

export const deleteAppointmentRequest = ({ id, setIsLoading, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  localDb.appointments
    .delete(id)
    .then(() => onSuccess?.({ id }))
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};