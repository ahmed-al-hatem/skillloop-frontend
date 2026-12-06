import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import { AdminDashboardTrendSchema } from '../schemas/dashboard.schema';
import { KpiCard } from './KpiCard';

it.each([null, 0, 8])('draws the trend with a comparison of %s', (changePercent) => {
  const trend = AdminDashboardTrendSchema.parse({
    changePercent,
    sentiment: 'neutral',
    points: [
      { date: '2026-12-05', value: 3 },
      { date: '2026-12-06', value: 4 },
    ],
  });

  const { container } = render(
    <MemoryRouter>
      <KpiCard label="الحجوزات الجديدة" value={4} format={String} to="/" trend={trend} />
    </MemoryRouter>,
  );

  expect(container.querySelector('polyline')).toBeInTheDocument();
  if (changePercent === null) expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  else expect(screen.getByText(changePercent === 0 ? '0%' : '+8%')).toBeInTheDocument();
});
