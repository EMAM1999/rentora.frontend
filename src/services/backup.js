import { localDb } from './localDb';

const TABLES = ['inventory_items', 'invoices', 'invoice_items', 'appointments'];

export async function exportBackup() {
    const data = {};
    for (const table of TABLES) {
        data[table] = await localDb.table(table).toArray();
    }
    return {
        app: 'rentora',
        version: 1,
        exportedAt: new Date().toISOString(),
        data,
    };
}

export async function downloadBackup() {
    const backup = await exportBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rentora-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

export async function importBackup(json) {
    if (!json || json.app !== 'rentora' || !json.data) {
        throw new Error('Not a Rentora backup file');
    }
    await localDb.transaction('rw', localDb.tables, async () => {
        for (const table of TABLES) {
            await localDb.table(table).clear();
            const rows = Array.isArray(json.data[table]) ? json.data[table] : [];
            if (rows.length > 0) await localDb.table(table).bulkAdd(rows);
        }
    });
    return { ok: true };
}

export function parseBackupFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            try { resolve(JSON.parse(reader.result)); }
            catch (e) { reject(new Error('Invalid JSON file')); }
        };
        reader.onerror = () => reject(new Error('Could not read file'));
        reader.readAsText(file);
    });
}