import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  FaPlus, FaTrash, FaEdit, FaFileInvoice, FaArrowLeft, FaSave, FaTimes,
} from 'react-icons/fa';
import useModules from '../../hooks/useModules';
import ModuleShell from '../../components/modules/ModuleShell';
import ConfirmButton from '../../components/ui/ConfirmButton';
import ContentSpinner from '../../components/ui/ContentSpinner';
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
  const [initialLoading, setInitialLoading] = useState(true);
  const [savingInvoice, setSavingInvoice] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyInvoice);

  const [openInvoiceId, setOpenInvoiceId] = useState(null);
  const [items, setItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [itemForm, setItemForm] = useState(emptyItem);
  const [editingItemId, setEditingItemId] = useState(null);
  const [savingItem, setSavingItem] = useState(false);

  const loadInvoices = (showInitial = false) => {
    if (!activeStore?.id) { setInitialLoading(false); return; }
    if (showInitial) setInitialLoading(true);
    listInvoicesRequest({
      storeId: activeStore.id,
      setData: setInvoices,
      onFailure: () => toast.error('Failed to load invoices'),
    });
    if (showInitial) setInitialLoading(false);
  };

  useEffect(() => { loadInvoices(true); }, [activeStore?.id]);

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

  const cancelInvoiceEdit = () => { setEditingId(null); setForm(emptyInvoice); };
  const cancelItemEdit = () => { setEditingItemId(null); setItemForm(emptyItem); };

  const submitInvoice = (e) => {
    e.preventDefault();
    if (!activeStore?.id) return toast.error('No active store');
    if (!form.customerName.trim()) return toast.error('Customer name is required');

    const done = () => { cancelInvoiceEdit(); loadInvoices(); };

    if (editingId) {
      updateInvoiceRequest({
        id: editingId,
        body: form,
        setIsLoading: setSavingInvoice,
        onSuccess: () => { toast.success('Invoice updated'); done(); },
        onFailure: () => toast.error('Update failed'),
      });
    } else {
      createInvoiceRequest({
        storeId: activeStore.id,
        body: form,
        setIsLoading: setSavingInvoice,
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
      cancelItemEdit();
      loadItems(openInvoiceId);
      loadInvoices();
    };

    if (editingItemId) {
      updateInvoiceItemRequest({
        id: editingItemId,
        body: itemForm,
        setIsLoading: setSavingItem,
        onSuccess: done,
        onFailure: () => toast.error('Update failed'),
      });
    } else {
      createInvoiceItemRequest({
        invoiceId: openInvoiceId,
        storeId: activeStore.id,
        body: itemForm,
        setIsLoading: setSavingItem,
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

  if (modulesLoading) return <ContentSpinner />;

  if (!activeStore) {
    return (
      <ModuleShell title="Invoices">
        <div className="module-empty">
          <FaFileInvoice className="module-empty__icon" />
          <h2 className="module-empty__title">No store selected</h2>
          <p className="module-empty__text">Select a store from the top navigation to manage its invoices.</p>
        </div>
      </ModuleShell>
    );
  }

  // ---------- Detail view ----------
  if (openInvoice) {
    const total = invoiceTotal(items);
    return (
      <ModuleShell
        title={`Invoice #${openInvoice.id} — ${openInvoice.customerName}`}
        subtitle={`Status: ${openInvoice.status} · Issued ${new Date(openInvoice.issuedAt).toLocaleDateString()}`}
        actions={
          <button className="btn btn-secondary" onClick={() => setOpenInvoiceId(null)}>
            <FaArrowLeft /> Back
          </button>
        }
      >
        {openInvoice.notes && <p className="text-muted">{openInvoice.notes}</p>}

        <form onSubmit={submitItem} className="store-form">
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
          <div className="module-form-actions">
            {editingItemId && (
              <button type="button" className="btn btn-secondary" onClick={cancelItemEdit}>
                <FaTimes /> Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary" disabled={savingItem}>
              <FaSave /> {editingItemId ? 'Update item' : 'Add item'}
            </button>
          </div>
        </form>

        {itemsLoading && <ContentSpinner label="Loading items…" />}

        {!itemsLoading && items.length === 0 && (
          <div className="module-empty">
            <FaFileInvoice className="module-empty__icon" />
            <h2 className="module-empty__title">No items yet</h2>
            <p className="module-empty__text">Add line items using the form above.</p>
          </div>
        )}

        {!itemsLoading && items.length > 0 && (
          <div className="module-table">
            <div className="module-table__scroll">
              <table>
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Line total</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it) => (
                    <tr key={it.id}>
                      <td>{it.description}</td>
                      <td>{it.qty}</td>
                      <td>{money(it.price)}</td>
                      <td>{money((parseFloat(it.qty) || 0) * (parseFloat(it.price) || 0))}</td>
                      <td>
                        <div className="module-table__actions">
                          <button className="btn btn-secondary" onClick={() => startEditItem(it)} aria-label="Edit">
                            <FaEdit />
                          </button>
                          <ConfirmButton
                            className="btn btn-secondary"
                            pendingClassName="btn btn-confirm-pending"
                            onConfirm={() => removeItem(it.id)}
                            title="Delete line item"
                          >
                            <FaTrash />
                          </ConfirmButton>
                        </div>
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={3} className="text-right font-bold">Total</td>
                    <td className="font-bold">{money(total)}</td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </ModuleShell>
    );
  }

  // ---------- List view ----------
  return (
    <ModuleShell
      title={`Invoices — ${activeStore.name}`}
      subtitle="Invoices and line items are stored locally on this device."
    >
      <form onSubmit={submitInvoice} className="store-form">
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
        <div className="module-form-actions">
          {editingId && (
            <button type="button" className="btn btn-secondary" onClick={cancelInvoiceEdit}>
              <FaTimes /> Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={savingInvoice}>
            <FaPlus /> {editingId ? 'Update invoice' : 'New invoice'}
          </button>
        </div>
      </form>

      {initialLoading && <ContentSpinner label="Loading invoices…" />}

      {!initialLoading && invoices.length === 0 && (
        <div className="module-empty">
          <FaFileInvoice className="module-empty__icon" />
          <h2 className="module-empty__title">No invoices yet</h2>
          <p className="module-empty__text">Create your first invoice using the form above.</p>
        </div>
      )}

      {!initialLoading && invoices.length > 0 && (
        <div className="module-table">
          <div className="module-table__scroll">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer</th>
                  <th>Issued</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td>{inv.id}</td>
                    <td>{inv.customerName}</td>
                    <td>{new Date(inv.issuedAt).toLocaleDateString()}</td>
                    <td>
                      <span className={`module-badge module-badge--${inv.status}`}>{inv.status}</span>
                    </td>
                    <td>
                      <div className="module-table__actions">
                        <button className="btn btn-secondary" onClick={() => setOpenInvoiceId(inv.id)}>Open</button>
                        <button className="btn btn-secondary" onClick={() => startEdit(inv)} aria-label="Edit">
                          <FaEdit />
                        </button>
                        <ConfirmButton
                          className="btn btn-secondary"
                          pendingClassName="btn btn-confirm-pending"
                          onConfirm={() => removeInvoice(inv.id)}
                          title="Delete invoice and its items"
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