import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FaPlus, FaTrash, FaEdit } from 'react-icons/fa';
import useModules from '../../hooks/useModules';
import {
  listInventoryItemsRequest,
  createInventoryItemRequest,
  updateInventoryItemRequest,
  deleteInventoryItemRequest,
} from '../../services/requests/Inventory';

const emptyForm = { name: '', sku: '', category: '', price: '', stock: '' };

export default function ModulePage() {
  const { activeStore } = useModules();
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
    });
  };

  useEffect(load, [activeStore?.id]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name is required');
    if (!activeStore?.id) return toast.error('No active store');

    const body = {
      ...form,
      price: parseFloat(form.price) || 0,
      stock: parseInt(form.stock) || 0,
    };

    if (editingId) {
      updateInventoryItemRequest({
        id: editingId,
        body,
        setIsLoading: setLoading,
        onSuccess: () => { toast.success('Updated'); setForm(emptyForm); setEditingId(null); load(); },
      });
    } else {
      createInventoryItemRequest({
        storeId: activeStore.id,
        body,
        setIsLoading: setLoading,
        onSuccess: () => { toast.success('Added'); setForm(emptyForm); load(); },
      });
    }
  };

  const remove = (id) => {
    if (!window.confirm('Delete this item?')) return;
    deleteInventoryItemRequest({
      id,
      onSuccess: () => { toast.success('Deleted'); load(); },
    });
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name || '', sku: item.sku || '', category: item.category || '',
      price: item.price ?? '', stock: item.stock ?? '',
    });
  };

  return (
    <div>
      <h1>Inventory</h1>
      <form onSubmit={submit} className="store-form" style={{ marginBottom: 24 }}>
        <div className="form-row">
          <div className="form-group"><label>Name *</label><input name="name" value={form.name} onChange={onChange} required /></div>
          <div className="form-group"><label>SKU</label><input name="sku" value={form.sku} onChange={onChange} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Category</label><input name="category" value={form.category} onChange={onChange} /></div>
          <div className="form-group"><label>Price</label><input name="price" type="number" step="0.01" value={form.price} onChange={onChange} /></div>
          <div className="form-group"><label>Stock</label><input name="stock" type="number" value={form.stock} onChange={onChange} /></div>
        </div>
        <div className="form-actions">
          {editingId && <button type="button" className="btn btn-secondary" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <FaPlus /> {editingId ? 'Update' : 'Add item'}
          </button>
        </div>
      </form>

      {loading && <p>Loading…</p>}
      {!loading && items.length === 0 && <p>No items yet.</p>}

      {!loading && items.length > 0 && (
        <table className="table" style={{ width: '100%' }}>
          <thead><tr><th>Name</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id}>
                <td>{it.name}</td><td>{it.sku}</td><td>{it.category}</td>
                <td>{it.price}</td><td>{it.stock}</td>
                <td>
                  <button className="btn btn-secondary" onClick={() => startEdit(it)}><FaEdit /></button>
                  <button className="btn btn-secondary" onClick={() => remove(it.id)}><FaTrash /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}