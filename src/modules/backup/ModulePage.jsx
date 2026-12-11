import React, { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { FaDownload, FaUpload, FaDatabase } from 'react-icons/fa';
import ModuleShell from '../../components/modules/ModuleShell';
import ConfirmButton from '../../components/ui/ConfirmButton';
import { downloadBackup, importBackup, parseBackupFile } from '../../services/backup';

export default function ModulePage() {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [pendingJson, setPendingJson] = useState(null);
  const [pendingName, setPendingName] = useState('');

  const onExport = async () => {
    setBusy(true);
    try {
      await downloadBackup();
      toast.success('Backup downloaded');
    } catch (err) {
      toast.error(err.message || 'Export failed');
    } finally {
      setBusy(false);
    }
  };

  const onPickFile = () => fileRef.current?.click();

  const onFileChosen = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const json = await parseBackupFile(file);
      if (json.app !== 'rentora' || !json.data) throw new Error('Not a Rentora backup file');
      setPendingJson(json);
      setPendingName(file.name);
    } catch (err) {
      toast.error(err.message || 'Could not read backup');
    } finally {
      setBusy(false);
    }
  };

  const onConfirmImport = async () => {
    if (!pendingJson) return;
    setBusy(true);
    try {
      await importBackup(pendingJson);
      toast.success('Backup restored');
      setPendingJson(null);
      setPendingName('');
    } catch (err) {
      toast.error(err.message || 'Import failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModuleShell
      title="Backup & Restore"
      subtitle="Export all local module data as a JSON file, or restore from a previous export. This does not touch the server."
    >
      <div className="module-empty" style={{ display: 'block' }}>
        <FaDatabase className="module-empty__icon" />
        <h2 className="module-empty__title">Local data</h2>
        <p className="module-empty__text">
          All inventory, invoices, and appointments live only in this browser.
          Export a backup before clearing browser data or switching devices.
        </p>

        <div className="module-empty__actions" style={{ marginTop: 'var(--spacing-6)' }}>
          <button className="btn btn-primary" onClick={onExport} disabled={busy}>
            <FaDownload /> Export backup
          </button>
          <button className="btn btn-secondary" onClick={onPickFile} disabled={busy}>
            <FaUpload /> Import backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={onFileChosen}
            hidden
          />
        </div>

        {pendingJson && (
          <div
            style={{
              marginTop: 'var(--spacing-6)',
              padding: 'var(--spacing-4)',
              border: '1px solid var(--gray-200)',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--gray-50)',
              textAlign: 'start',
            }}
          >
            <p style={{ marginBottom: 'var(--spacing-2)' }}>
              Ready to restore from <strong>{pendingName}</strong>. This will
              replace all local module data.
            </p>
            <div style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
              <ConfirmButton
                className="btn btn-danger"
                pendingClassName="btn btn-confirm-pending"
                onConfirm={onConfirmImport}
              >
                Restore
              </ConfirmButton>
              <button
                className="btn btn-secondary"
                onClick={() => { setPendingJson(null); setPendingName(''); }}
                disabled={busy}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </ModuleShell>
  );
}