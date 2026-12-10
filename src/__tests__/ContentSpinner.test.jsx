import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ContentSpinner from '../components/ui/ContentSpinner';

describe('ContentSpinner', () => {
  it('renders the default label', () => {
    render(<ContentSpinner />);
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });

  it('renders a custom label', () => {
    render(<ContentSpinner label="Fetching invoices…" />);
    expect(screen.getByText('Fetching invoices…')).toBeInTheDocument();
  });
});