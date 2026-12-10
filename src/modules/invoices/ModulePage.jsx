import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { FaPlus, FaTrash, FaEdit, FaFileInvoice, FaArrowLeft, FaSave } from 'react-icons/fa';
import useModules from '../../hooks/useModules';
import {
  listInvoicesRequest,
  createInvoiceRequest,
  updateInvoiceRequest,
  deleteInvoiceRequest,
  listInvoiceItemsRequest,
  createInvoiceItemRequest,
  updateInvoiceItemRequest,
  deleteInvoiceItemRequest,
} from '../../services/requests/Invoices';

const emptyInvoice = { customerName: '', status: 'draft', notes: '', issuedAt: '' };
const emptyItem = { description: '', qty: '', price: '' };

const invoiceTotal = (items) =>
  items.reduce((sum, it) => sum + (parseFloat(it.qty) || 0) * (parseFloat(it.price) || 0), 0);

const money = (n) => (Number.isFinite(n) ? n.toFixed(2) : '0.00');

export default function ModulePage() {
  const { activeStore, loading: modulesLoading } = useModules();

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyInvoice);

  const [openInvoiceId, setOpenInvoiceId] = useState(null);
  const [items, setItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [itemForm, setItemForm] = useState(emptyItem);
  const [editingItemId, setEditingItemId] = useState(null);

  const loadInvoices = () => {
    if (!activeStore?.id) return;
    listInvoicesRequest({
      storeId: activeStore.id,
      setIsLoading: setLoading,
      setData: setInvoices,
      onFailure: () => toast.error('Failed to load invoices'),
    });
  };

  useEffect(loadInvoices, [activeStore?.id]);

  const loadItems = (invoiceId) => {
    listInvoiceItemsRequest({
      invoiceId,
      setIsLoading: setItemsLoading,
      setData: setItems,
      onFailure: () => toast.error('Failed to load items'),
    });
  };

  useEffect(() => {
    if (openInvoiceId != null) loadItems(openInvoiceId);
    else setItems([]);
  }, [openInvoiceId]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const onItemChange = (e) => setItemForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submitInvoice = (e) => {
    e.preventDefault();
    if (!activeStore?.id) return toast.error('No active store');
    if (!form.customerName.trim()) return toast.error('Customer name is required');

    const done = () => { setForm(emptyInvoice); setEditingId(null); loadInvoices(); };

    if (editingId) {
      updateInvoiceRequest({
        id: editingId,
        body: form,
        setIsLoading: setLoading,
        onSuccess: () => { toast.success('Invoice updated'); done(); },
        onFailure: () => toast.error('Update failed'),
      });
    } else {
      createInvoiceRequest({
        storeId: activeStore.id,
        body: form,
        setIsLoading: setLoading,
        onSuccess: () => { toast.success('Invoice created'); done(); },
        onFailure: () => toast.error('Create failed'),
      });
    }
  };

  const startEdit = (inv) => {
    setEditingId(inv.id);
    setForm({
      customerName: inv.customerName || '',
      status: inv.status || 'draft',
      notes: inv.notes || '',
      issuedAt: inv.issuedAt ? new Date(inv.issuedAt).toISOString().slice(0, 10) : '',
    });
  };

  const removeInvoice = (id) => {
    if (!window.confirm('Delete this invoice and all its items?')) return;
    deleteInvoiceRequest({
      id,
      onSuccess: () => {
        toast.success('Invoice deleted');
        if (openInvoiceId === id) setOpenInvoiceId(null);
        loadInvoices();
      },
      onFailure: () => toast.error('Delete failed'),
    });
  };

  const submitItem = (e) => {
    e.preventDefault();
    if (!openInvoiceId) return;
    if (!itemForm.description.trim()) return toast.error('Description is required');

    const done = () => {
      setItemForm(emptyItem);
      setEditingItemId(null);
      loadItems(openInvoiceId);
      loadInvoices(); // total may change
    };

    if (editingItemId) {
      updateInvoiceItemRequest({
        id: editingItemId,
        body: itemForm,
        setIsLoading: setItemsLoading,
        onSuccess: done,
        onFailure: () => toast.error('Update failed'),
      });
    } else {
      createInvoiceItemRequest({
        invoiceId: openInvoiceId,
        storeId: activeStore.id,
        body: itemForm,
        setIsLoading: setItemsLoading,
        onSuccess: done,
        onFailure: () => toast.error('Create failed'),
      });
    }
  };

  const startEditItem = (it) => {
    setEditingItemId(it.id);
    setItemForm({
      description: it.description || '',
      qty: it.qty ?? '',
      price: it.price ?? '',
    });
  };

  const removeItem = (id) => {
    if (!window.confirm('Delete this item?')) return;
    deleteInvoiceItemRequest({
      id,
      onSuccess: () => { loadItems(openInvoiceId); loadInvoices(); },
      onFailure: () => toast.error('Delete failed'),
    });
  };

  const openInvoice = useMemo(
    () => invoices.find((inv) => inv.id === openInvoiceId) || null,
    [invoices, openInvoiceId]
  );

  if (modulesLoading) return <p>Loading module…</p>;

  if (!activeStore) {
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        <FaFileInvoice size={48} />
        <h2>No store selected</h2>
        <p>Select a store to manage its invoices.</p>
      </div>
    );
  }

  // ---- Detail view ----
  if (openInvoice) {
    const total = invoiceTotal(items);
    return (
      <div>
        <button className="btn btn-secondary" onClick={() => setOpenInvoiceId(null)}>
          <FaArrowLeft /> Back to invoices
        </button>

        <h1 style={{ marginTop: 12 }}>
          Invoice #{openInvoice.id} — {openInvoice.customerName}
        </h1>
        <p>
          Status: <strong>{openInvoice.status}</strong> · Issued:{' '}
          {new Date(openInvoice.issuedAt).toLocaleDateString()}
        </p>
        {openInvoice.notes && <p><em>{openInvoice.notes}</em></p>}

        <form onSubmit={submitItem} className="store-form" style={{ marginTop: 16 }}>
          <div className="form-row">
            <div className="form-group">
              <label>Description *</label>
              <input name="description" value={itemForm.description} onChange={onItemChange} required />
            </div>
            <div className="form-group">
              <label>Qty</label>
              <input name="qty" type="number" min="0" step="0.01" value={itemForm.qty} onChange={onItemChange} />
            </div>
            <div className="form-group">
              <label>Price</label>
              <input name="price" type="number" min="0" step="0.01" value={itemForm.price} onChange={onItemChange} />
            </div>
          </div>
          <div className="form-actions">
            {editingItemId && (
              <button type="button" className="btn btn-secondary"
                onClick={() => { setEditingItemId(null); setItemForm(emptyItem); }}>
                Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary" disabled={itemsLoading}>
              <FaSave /> {editingItemId ? 'Update item' : 'Add item'}
            </button>
          </div>
        </form>

        {itemsLoading && <p>Loading items…</p>}
        {!itemsLoading && items.length === 0 && <p>No items yet.</p>}

        {!itemsLoading && items.length > 0 && (
          <table className="table" style={{ width: '100%', marginTop: 12 }}>
            <thead>
              <tr><th>Description</th><th>Qty</th><th>Price</th><th>Line total</th><th></th></tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td>{it.description}</td>
                  <td>{it.qty}</td>
                  <td>{money(it.price)}</td>
                  <td>{money((parseFloat(it.qty) || 0) * (parseFloat(it.price) || 0))}</td>
                  <td>
                    <button className="btn btn-secondary" onClick={() => startEditItem(it)} aria-label="Edit"><FaEdit /></button>
                    <button className="btn btn-secondary" onClick={() => removeItem(it.id)} aria-label="Delete"><FaTrash /></button>
                  </td>
                </tr>
              ))}
              <tr>
                <td colSpan={3} style={{ textAlign: 'right', fontWeight: 'bold' }}>Total</td>
                <td style={{ fontWeight: 'bold' }}>{money(total)}</td>
                <td></td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
    );
  }

  // ---- List view ----
  return (
    <div>
      <h1>Invoices — {activeStore.name}</h1>

      <form onSubmit={submitInvoice} className="store-form" style={{ marginBottom: 24 }}>
        <div className="form-row">
          <div className="form-group">
            <label>Customer *</label>
            <input name="customerName" value={form.customerName} onChange={onChange} required />
          </div>
          <div className="form-group">
            <label>Issued date</label>
            <input name="issuedAt" type="date" value={form.issuedAt} onChange={onChange} />
          </div>
          <div className="form-group">
            <label>Status</label>
            <select name="status" value={form.status} onChange={onChange}>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>Notes</label>
          <textarea name="notes" rows={2} value={form.notes} onChange={onChange} />
        </div>
        <div className="form-actions">
          {editingId && (
            <button type="button" className="btn btn-secondary"
              onClick={() => { setEditingId(null); setForm(emptyInvoice); }}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <FaPlus /> {editingId ? 'Update invoice' : 'New invoice'}
          </button>
        </div>
      </form>

      {loading && <p>Loading…</p>}
      {!loading && invoices.length === 0 && <p>No invoices yet.</p>}

      {!loading && invoices.length > 0 && (
        <table className="table" style={{ width: '100%' }}>
          <thead>
            <tr><th>#</th><th>Customer</th><th>Issued</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id}>
                <td>{inv.id}</td>
                <td>{inv.customerName}</td>
                <td>{new Date(inv.issuedAt).toLocaleDateString()}</td>
                <td>{inv.status}</td>
                <td>
                  <button className="btn btn-secondary" onClick={() => setOpenInvoiceId(inv.id)}>Open</button>
                  <button className="btn btn-secondary" onClick={() => startEdit(inv)} aria-label="Edit"><FaEdit /></button>
                  <button className="btn btn-secondary" onClick={() => removeInvoice(inv.id)} aria-label="Delete"><FaTrash /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}