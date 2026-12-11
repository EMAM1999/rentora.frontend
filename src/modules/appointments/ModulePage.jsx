import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FaPlus, FaTrash, FaEdit, FaCalendarAlt, FaTimes, FaCheck } from 'react-icons/fa';
import useModules from '../../hooks/useModules';
import ModuleShell from '../../components/modules/ModuleShell';
import ConfirmButton from '../../components/ui/ConfirmButton';
import ContentSpinner from '../../components/ui/ContentSpinner';
import {
  listAppointmentsRequest,
  createAppointmentRequest,
  updateAppointmentRequest,
  deleteAppointmentRequest,
} from '../../services/requests/Appointments';

const emptyForm = {
  patientName: '',
  phone: '',
  scheduledAt: '',
  status: 'scheduled',
  notes: '',
};

const fmtDate = (ts) => (ts ? new Date(ts).toLocaleString() : '—');

export default function ModulePage() {
  const { activeStore, loading: modulesLoading } = useModules();
  const [appointments, setAppointments] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = (showInitial = false) => {
    if (!activeStore?.id) { setInitialLoading(false); return; }
    if (showInitial) setInitialLoading(true);
    listAppointmentsRequest({
      storeId: activeStore.id,
      setData: setAppointments,
      onFailure: () => toast.error('Failed to load appointments'),
    });
    if (showInitial) setInitialLoading(false);
  };

  useEffect(() => { load(true); }, [activeStore?.id]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const cancelEdit = () => { setEditingId(null); setForm(emptyForm); };

  const submit = (e) => {
    e.preventDefault();
    if (!activeStore?.id) return toast.error('No active store');
    if (!form.patientName.trim()) return toast.error('Patient name is required');
    if (!form.scheduledAt) return toast.error('Date and time are required');

    const body = {
      patientName: form.patientName.trim(),
      phone: form.phone.trim(),
      scheduledAt: new Date(form.scheduledAt).getTime(),
      status: form.status || 'scheduled',
      notes: form.notes || '',
    };

    const done = () => { cancelEdit(); load(); };

    if (editingId) {
      updateAppointmentRequest({
        id: editingId,
        body,
        setIsLoading: setSaving,
        onSuccess: () => { toast.success('Appointment updated'); done(); },
        onFailure: () => toast.error('Update failed'),
      });
    } else {
      createAppointmentRequest({
        storeId: activeStore.id,
        body,
        setIsLoading: setSaving,
        onSuccess: () => { toast.success('Appointment created'); done(); },
        onFailure: () => toast.error('Create failed'),
      });
    }
  };

  const startEdit = (a) => {
    setEditingId(a.id);
    setForm({
      patientName: a.patientName || '',
      phone: a.phone || '',
      scheduledAt: a.scheduledAt ? new Date(a.scheduledAt).toISOString().slice(0, 16) : '',
      status: a.status || 'scheduled',
      notes: a.notes || '',
    });
  };

  const remove = (id) => {
    deleteAppointmentRequest({
      id,
      onSuccess: () => { toast.success('Appointment deleted'); load(); },
      onFailure: () => toast.error('Delete failed'),
    });
  };

  const markStatus = (a, status) => {
    updateAppointmentRequest({
      id: a.id,
      body: { status },
      onSuccess: () => { toast.success(`Marked ${status}`); load(); },
      onFailure: () => toast.error('Update failed'),
    });
  };

  if (modulesLoading) return <ContentSpinner />;

  if (!activeStore) {
    return (
      <ModuleShell title="Appointments">
        <div className="module-empty">
          <FaCalendarAlt className="module-empty__icon" />
          <h2 className="module-empty__title">No store selected</h2>
          <p className="module-empty__text">Select a store from the top navigation to manage its appointments.</p>
        </div>
      </ModuleShell>
    );
  }

  return (
    <ModuleShell
      title={`Appointments — ${activeStore.name}`}
      subtitle="Appointments are stored locally on this device."
    >
      <form onSubmit={submit} className="store-form">
        <div className="form-row">
          <div className="form-group">
            <label>Patient name *</label>
            <input name="patientName" value={form.patientName} onChange={onChange} required />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input name="phone" value={form.phone} onChange={onChange} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Date &amp; time *</label>
            <input name="scheduledAt" type="datetime-local" value={form.scheduledAt} onChange={onChange} required />
          </div>
          <div className="form-group">
            <label>Status</label>
            <select name="status" value={form.status} onChange={onChange}>
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="no-show">No-show</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>Notes</label>
          <textarea name="notes" rows={2} value={form.notes} onChange={onChange} />
        </div>
        <div className="module-form-actions">
          {editingId && (
            <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
              <FaTimes /> Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <FaPlus /> {editingId ? 'Update appointment' : 'New appointment'}
          </button>
        </div>
      </form>

      {initialLoading && <ContentSpinner label="Loading appointments…" />}

      {!initialLoading && appointments.length === 0 && (
        <div className="module-empty">
          <FaCalendarAlt className="module-empty__icon" />
          <h2 className="module-empty__title">No appointments yet</h2>
          <p className="module-empty__text">Add the first appointment using the form above.</p>
        </div>
      )}

      {!initialLoading && appointments.length > 0 && (
        <div className="module-table">
          <div className="module-table__scroll">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Phone</th>
                  <th>Scheduled</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td>{a.patientName}</td>
                    <td>{a.phone}</td>
                    <td>{fmtDate(a.scheduledAt)}</td>
                    <td>
                      <span className={`module-badge module-badge--${a.status}`}>{a.status}</span>
                    </td>
                    <td>
                      <div className="module-table__actions">
                        {a.status === 'scheduled' && (
                          <button
                            className="btn btn-secondary"
                            onClick={() => markStatus(a, 'completed')}
                            title="Mark completed"
                            aria-label="Mark completed"
                          >
                            <FaCheck />
                          </button>
                        )}
                        <button className="btn btn-secondary" onClick={() => startEdit(a)} aria-label="Edit">
                          <FaEdit />
                        </button>
                        <ConfirmButton
                          className="btn btn-secondary"
                          pendingClassName="btn btn-confirm-pending"
                          onConfirm={() => remove(a.id)}
                          title="Delete appointment"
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