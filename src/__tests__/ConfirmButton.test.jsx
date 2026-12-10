import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import ConfirmButton from '../components/ui/ConfirmButton';

describe('ConfirmButton', () => {
  it('requires two clicks before calling onConfirm', () => {
    const onConfirm = vi.fn();
    render(<ConfirmButton onConfirm={onConfirm}>Delete</ConfirmButton>);
    fireEvent.click(screen.getByText('Delete'));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByText('Sure?')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Sure?'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('reverts after blur', () => {
    render(<ConfirmButton onConfirm={vi.fn()}>Delete</ConfirmButton>);
    fireEvent.click(screen.getByText('Delete'));
    fireEvent.blur(screen.getByRole('button'));
    expect(screen.getByText('Delete')).toBeInTheDocument();
  });

  it('reverts after 3 seconds', () => {
    vi.useFakeTimers();
    render(<ConfirmButton onConfirm={vi.fn()}>Delete</ConfirmButton>);
    fireEvent.click(screen.getByText('Delete'));
    act(() => { vi.advanceTimersByTime(3100); });
    expect(screen.getByText('Delete')).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('does nothing when disabled', () => {
    const onConfirm = vi.fn();
    render(<ConfirmButton onConfirm={onConfirm} disabled>Delete</ConfirmButton>);
    fireEvent.click(screen.getByText('Delete'));
    expect(onConfirm).not.toHaveBeenCalled();
  });
});