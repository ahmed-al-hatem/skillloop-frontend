import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { Payment } from '../schemas/payment.schema';
import { PaymentRow } from './PaymentRow';

function payment(over: Partial<Payment> = {}): Payment {
  return {
    id: 'a1b2c3d4-0000-0000-0000-000000000000',
    status: 'PAID',
    package: {
      id: 'pkg-growth',
      code: 'GROWTH',
      nameAr: 'باقة النمو',
      nameEn: 'Growth',
      points: 300,
      priceCents: 2500,
      currency: 'USD',
      sortOrder: 2,
    },
    points: 300,
    priceCents: 2500,
    currency: 'USD',
    returnTo: null,
    failureReason: null,
    expiresAt: '2026-11-27T11:00:00Z',
    paidAt: null,
    failedAt: null,
    createdAt: '2026-11-27T10:00:00Z',
    ...over,
  };
}

function renderRow(p: Payment, onRetry?: (p: Payment) => void) {
  return render(
    <MemoryRouter>
      <ul>
        <PaymentRow payment={p} onRetry={onRetry} />
      </ul>
    </MemoryRouter>,
  );
}

describe('PaymentRow', () => {
  it('shows the package, status, reference, points and price of a paid payment', () => {
    renderRow(payment());
    expect(screen.getByText('باقة النمو')).toBeInTheDocument();
    expect(screen.getByText('مدفوعة')).toBeInTheDocument();
    expect(screen.getByText('#A1B2C3D4')).toBeInTheDocument();
    expect(screen.getByText('300')).toBeInTheDocument();
    expect(screen.getByText('25.00')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows the API reason of a failed payment and retries it', async () => {
    const onRetry = vi.fn();
    const failed = payment({ status: 'FAILED', failureReason: 'رفضت البوابة البطاقة' });
    renderRow(failed, onRetry);
    expect(screen.getByText('رفضت البوابة البطاقة')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'حاول مرة أخرى' }));
    expect(onRetry).toHaveBeenCalledWith(failed);
  });

  it('links a pending Sham Cash payment back to its checkout', () => {
    renderRow(payment({ status: 'PENDING', method: 'SHAM_CASH' }));
    expect(screen.getByText('شام كاش', { exact: false })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'أكمل الدفع' })).toHaveAttribute(
      'href',
      expect.stringContaining('a1b2c3d4'),
    );
  });
});
