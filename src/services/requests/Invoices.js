import { localDb } from '../localDb';

const now = () => Date.now();

// ---------- Invoices ----------

export const listInvoicesRequest = ({ storeId, setIsLoading, setData, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  localDb.invoices
    .where('storeId').equals(storeId)
    .reverse()
    .sortBy('issuedAt')
    .then((rows) => {
      setData?.(rows);
      onSuccess?.(rows);
    })
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};

export const createInvoiceRequest = ({ storeId, body, setIsLoading, setData, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  const payload = {
    storeId,
    customerName: body.customerName?.trim() || '',
    status: body.status || 'draft',
    issuedAt: body.issuedAt ? new Date(body.issuedAt).getTime() : now(),
    notes: body.notes || '',
    updatedAt: now(),
  };
  localDb.invoices
    .add(payload)
    .then(async (id) => {
      const created = await localDb.invoices.get(id);
      setData?.(created);
      onSuccess?.(created);
    })
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};

export const updateInvoiceRequest = ({ id, body, setIsLoading, setData, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  const patch = { ...body, updatedAt: now() };
  if (body.issuedAt) patch.issuedAt = new Date(body.issuedAt).getTime();
  localDb.invoices
    .update(id, patch)
    .then(async () => {
      const updated = await localDb.invoices.get(id);
      setData?.(updated);
      onSuccess?.(updated);
    })
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};

export const deleteInvoiceRequest = ({ id, setIsLoading, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  localDb.transaction('rw', localDb.invoices, localDb.invoice_items, async () => {
    await localDb.invoice_items.where('invoiceId').equals(id).delete();
    await localDb.invoices.delete(id);
  })
    .then(() => onSuccess?.({ id }))
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};

// ---------- Invoice items ----------

export const listInvoiceItemsRequest = ({ invoiceId, setIsLoading, setData, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  localDb.invoice_items
    .where('invoiceId').equals(invoiceId)
    .toArray()
    .then((rows) => {
      setData?.(rows);
      onSuccess?.(rows);
    })
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};

export const createInvoiceItemRequest = ({ invoiceId, storeId, body, setIsLoading, setData, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  const payload = {
    invoiceId,
    storeId,
    description: body.description?.trim() || '',
    qty: parseFloat(body.qty) || 0,
    price: parseFloat(body.price) || 0,
    updatedAt: now(),
  };
  localDb.invoice_items
    .add(payload)
    .then(async (id) => {
      const created = await localDb.invoice_items.get(id);
      setData?.(created);
      onSuccess?.(created);
    })
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};

export const updateInvoiceItemRequest = ({ id, body, setIsLoading, setData, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  const patch = {
    ...body,
    qty: body.qty !== undefined ? parseFloat(body.qty) || 0 : undefined,
    price: body.price !== undefined ? parseFloat(body.price) || 0 : undefined,
    updatedAt: now(),
  };
  // strip undefined so Dexie does not overwrite fields with undefined
  Object.keys(patch).forEach((k) => patch[k] === undefined && delete patch[k]);
  localDb.invoice_items
    .update(id, patch)
    .then(async () => {
      const updated = await localDb.invoice_items.get(id);
      setData?.(updated);
      onSuccess?.(updated);
    })
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};

export const deleteInvoiceItemRequest = ({ id, setIsLoading, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  localDb.invoice_items
    .delete(id)
    .then(() => onSuccess?.({ id }))
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};