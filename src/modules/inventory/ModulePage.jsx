import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FaPlus, FaTrash, FaEdit, FaBoxes, FaTimes } from 'react-icons/fa';
import useModules from '../../hooks/useModules';
import ModuleShell from '../../components/modules/ModuleShell';
import ConfirmButton from '../../components/ui/ConfirmButton';
import ContentSpinner from '../../components/ui/ContentSpinner';
import {
  listInventoryItemsRequest,
  createInventoryItemRequest,
  updateInventoryItemRequest,
  deleteInventoryItemRequest,
} from '../../services/requests/Inventory';

const emptyForm = { name: '', sku: '', category: '', price: '', stock: '' };

export default function ModulePage() {
  const { activeStore, loading: modulesLoading } = useModules();
  const [items, setItems] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = (showInitial = false) => {
    if (!activeStore?.id) { setInitialLoading(false); return; }
    if (showInitial) setInitialLoading(true);
    listInventoryItemsRequest({
      storeId: activeStore.id,
      setData: setItems,
      onFailure: () => toast.error('Failed to load inventory'),
    });
    if (showInitial) setInitialLoading(false);
  };

  useEffect(() => { load(true); }, [activeStore?.id]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const cancelEdit = () => { setEditingId(null); setForm(emptyForm); };

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name is required');
    if (!activeStore?.id) return toast.error('No active store selected');

    const body = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category.trim(),
      price: parseFloat(form.price) || 0,
      stock: parseInt(form.stock, 10) || 0,
    };

    const done = () => { cancelEdit(); load(); };

    if (editingId) {
      updateInventoryItemRequest({
        id: editingId,
        body,
        setIsLoading: setSaving,
        onSuccess: () => { toast.success('Item updated'); done(); },
        onFailure: () => toast.error('Update failed'),
      });
    } else {
      createInventoryItemRequest({
        storeId: activeStore.id,
        body,
        setIsLoading: setSaving,
        onSuccess: () => { toast.success('Item added'); done(); },
        onFailure: () => toast.error('Create failed'),
      });
    }
  };

  const remove = (id) => {
    deleteInventoryItemRequest({
      id,
      onSuccess: () => { toast.success('Item deleted'); load(); },
      onFailure: () => toast.error('Delete failed'),
    });
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name || '',
      sku: item.sku || '',
      category: item.category || '',
      price: item.price ?? '',
      stock: item.stock ?? '',
    });
  };

  if (modulesLoading) return <ContentSpinner />;

  if (!activeStore) {
    return (
      <ModuleShell title="Inventory">
        <div className="module-empty">
          <FaBoxes className="module-empty__icon" />
          <h2 className="module-empty__title">No store selected</h2>
          <p className="module-empty__text">Select a store from the top navigation to manage its inventory.</p>
        </div>
      </ModuleShell>
    );
  }

  return (
    <ModuleShell
      title={`Inventory — ${activeStore.name}`}
      subtitle="Items stored locally on this device. Back them up before clearing browser data."
    >
      <form onSubmit={submit} className="store-form">
        <div className="form-row">
          <div className="form-group">
            <label>Name *</label>
            <input name="name" value={form.name} onChange={onChange} required />
          </div>
          <div className="form-group">
            <label>SKU</label>
            <input name="sku" value={form.sku} onChange={onChange} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Category</label>
            <input name="category" value={form.category} onChange={onChange} />
          </div>
          <div className="form-group">
            <label>Price</label>
            <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={onChange} />
          </div>
          <div className="form-group">
            <label>Stock</label>
            <input name="stock" type="number" min="0" value={form.stock} onChange={onChange} />
          </div>
        </div>
        <div className="module-form-actions">
          {editingId && (
            <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
              <FaTimes /> Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <FaPlus /> {editingId ? 'Update item' : 'Add item'}
          </button>
        </div>
      </form>

      {initialLoading && <ContentSpinner label="Loading inventory…" />}

      {!initialLoading && items.length === 0 && (
        <div className="module-empty">
          <FaBoxes className="module-empty__icon" />
          <h2 className="module-empty__title">No items yet</h2>
          <p className="module-empty__text">Add your first item using the form above.</p>
        </div>
      )}

      {!initialLoading && items.length > 0 && (
        <div className="module-table">
          <div className="module-table__scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id}>
                    <td>{it.name}</td>
                    <td>{it.sku}</td>
                    <td>{it.category}</td>
                    <td>{it.price}</td>
                    <td>{it.stock}</td>
                    <td>
                      <div className="module-table__actions">
                        <button className="btn btn-secondary" onClick={() => startEdit(it)} aria-label="Edit">
                          <FaEdit />
                        </button>
                        <ConfirmButton
                          className="btn btn-secondary"
                          pendingClassName="btn btn-confirm-pending"
                          onConfirm={() => remove(it.id)}
                          title="Delete item"
                        >
                          <FaTrash />
                        </ConfirmButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </ModuleShell>
  );
}