import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ModulePage from '../modules/backup/ModulePage';

vi.mock('../../services/backup', () => ({
  downloadBackup: vi.fn(),
  importBackup: vi.fn(),
  parseBackupFile: vi.fn(),
}));

describe('Backup ModulePage', () => {
  it('renders export and import buttons', () => {
    render(<ModulePage />);
    expect(screen.getByText(/Export backup/)).toBeInTheDocument();
    expect(screen.getByText(/Import backup/)).toBeInTheDocument();
  });

  it('renders the local-data explanation', () => {
    render(<ModulePage />);
    expect(screen.getByText(/All inventory, invoices, and appointments live only in this browser/)).toBeInTheDocument();
  });
});