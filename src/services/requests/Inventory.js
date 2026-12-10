import { localDb } from '../localDb';

const now = () => Date.now();

export const listInventoryItemsRequest = ({ storeId, setIsLoading, setData, setError, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  localDb.inventory_items
    .where('storeId').equals(storeId)
    .toArray()
    .then((rows) => {
      setData?.(rows);
      onSuccess?.(rows);
    })
    .catch((err) => {
      setError?.(err);
      onFailure?.(err);
    })
    .finally(() => setIsLoading?.(false));
};

export const createInventoryItemRequest = ({ storeId, body, setIsLoading, setData, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  const payload = { ...body, storeId, updatedAt: now() };
  localDb.inventory_items
    .add(payload)
    .then(async (id) => {
      const created = await localDb.inventory_items.get(id);
      setData?.(created);
      onSuccess?.(created);
    })
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};

export const updateInventoryItemRequest = ({ id, body, setIsLoading, setData, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  const patch = { ...body, updatedAt: now() };
  localDb.inventory_items
    .update(id, patch)
    .then(async () => {
      const updated = await localDb.inventory_items.get(id);
      setData?.(updated);
      onSuccess?.(updated);
    })
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};

export const deleteInventoryItemRequest = ({ id, setIsLoading, onSuccess, onFailure }) => {
  setIsLoading?.(true);
  localDb.inventory_items
    .delete(id)
    .then(() => onSuccess?.({ id }))
    .catch((err) => onFailure?.(err))
    .finally(() => setIsLoading?.(false));
};