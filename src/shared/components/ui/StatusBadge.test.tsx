import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusBadge } from './StatusBadge';

describe('StatusBadge', () => {
  it('is a light-purple status by default, with a decorative icon', () => {
    render(<StatusBadge icon="accepted">مقبول</StatusBadge>);
    const badge = screen.getByText('مقبول');
    expect(badge).toHaveClass('bg-accent', 'text-primary');
    expect(badge.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('uses lime for a step waiting on the member and an outline for info', () => {
    render(
      <>
        <StatusBadge variant="action">بانتظار ردّك</StatusBadge>
        <StatusBadge variant="info">لم يُسلَّم العمل</StatusBadge>
      </>,
    );
    expect(screen.getByText('بانتظار ردّك')).toHaveClass('bg-secondary');
    expect(screen.getByText('لم يُسلَّم العمل')).toHaveClass('border', 'bg-surface');
    expect(screen.getByText('بانتظار ردّك').querySelector('svg')).toBeNull();
  });
});
