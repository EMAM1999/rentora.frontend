import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FaPlus, FaTrash, FaEdit, FaBoxes } from 'react-icons/fa';
import useModules from '../../hooks/useModules';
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
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = () => {
    if (!activeStore?.id) return;
    listInventoryItemsRequest({
      storeId: activeStore.id,
      setIsLoading: setLoading,
      setData: setItems,
      onFailure: () => toast.error('Failed to load inventory'),
    });
  };

  useEffect(load, [activeStore?.id]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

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

    const onDone = () => {
      setForm(emptyForm);
      setEditingId(null);
      load();
    };

    if (editingId) {
      updateInventoryItemRequest({
        id: editingId,
        body,
        setIsLoading: setLoading,
        onSuccess: () => { toast.success('Item updated'); onDone(); },
        onFailure: () => toast.error('Update failed'),
      });
    } else {
      createInventoryItemRequest({
        storeId: activeStore.id,
        body,
        setIsLoading: setLoading,
        onSuccess: () => { toast.success('Item added'); onDone(); },
        onFailure: () => toast.error('Create failed'),
      });
    }
  };

  const remove = (id) => {
    if (!window.confirm('Delete this item?')) return;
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

  if (modulesLoading) {
    return <p>Loading module…</p>;
  }

  if (!activeStore) {
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        <FaBoxes size={48} />
        <h2>No store selected</h2>
        <p>Select a store to manage its inventory.</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Inventory — {activeStore.name}</h1>

      <form onSubmit={submit} className="store-form" style={{ marginBottom: 24 }}>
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
        <div className="form-actions">
          {editingId && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => { setEditingId(null); setForm(emptyForm); }}
            >
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <FaPlus /> {editingId ? 'Update' : 'Add item'}
          </button>
        </div>
      </form>

      {loading && <p>Loading…</p>}
      {!loading && items.length === 0 && <p>No items yet.</p>}

      {!loading && items.length > 0 && (
        <table className="table" style={{ width: '100%' }}>
          <thead>
            <tr><th>Name</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>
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
                  <button className="btn btn-secondary" onClick={() => startEdit(it)} aria-label="Edit"><FaEdit /></button>
                  <button className="btn btn-secondary" onClick={() => remove(it.id)} aria-label="Delete"><FaTrash /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}