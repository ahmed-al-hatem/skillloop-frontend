import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CategoryGlyph } from '@/features/categories';
import { getServiceCategoryIcon } from '../api/bookings.api';
import type { BookingListItem } from '../schemas/booking.schema';
import { BookingCard, type BookingCardProps } from './BookingCard';

vi.mock('../api/bookings.api', () => ({ getServiceCategoryIcon: vi.fn() }));

const HOUR = 3_600_000;

function booking(over: Partial<BookingListItem> = {}): BookingListItem {
  return {
    id: 'b1',
    status: 'ACCEPTED',
    myRole: 'RECEIVER',
    serviceId: 's1',
    serviceTitle: 'حصة جيتار للمبتدئين',
    serviceType: 'SESSION',
    pricePoints: 120,
    otherParty: {
      id: 'u1',
      fullName: 'سامر حداد',
      photoUrl: null,
      ratingAvg: 4.5,
      ratingCount: 3,
    } as BookingListItem['otherParty'],
    scheduledAt: null,
    dueAt: null,
    expiresAt: null,
    autoCompleteAt: null,
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-01T10:00:00Z',
    ...over,
  };
}

function setup(props: Partial<BookingCardProps> & { booking?: BookingListItem } = {}) {
  const onOpen = vi.fn();
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const { container } = render(
    <QueryClientProvider client={client}>
      <ul>
        <BookingCard booking={booking()} onOpen={onOpen} {...props} />
      </ul>
    </QueryClientProvider>,
  );
  return { onOpen, container, user: userEvent.setup() };
}

const glyphSrc = (container: HTMLElement) =>
  container.querySelector('img[aria-hidden="true"]')?.getAttribute('src') ?? '';

describe('BookingCard', () => {
  beforeEach(() => {
    vi.mocked(getServiceCategoryIcon).mockReset();
  });

  it('shows the icon of the booked service category', async () => {
    vi.mocked(getServiceCategoryIcon).mockResolvedValue('music');
    const { container } = setup();
    expect(getServiceCategoryIcon).toHaveBeenCalledWith('s1');
    const music = render(<CategoryGlyph icon="music" />).container;
    await waitFor(() => expect(glyphSrc(container)).toBe(glyphSrc(music)));
  });

  it('falls back to the generic icon when the service cannot be loaded', async () => {
    vi.mocked(getServiceCategoryIcon).mockRejectedValue(new Error('404'));
    const { container } = setup();
    await waitFor(() => expect(getServiceCategoryIcon).toHaveBeenCalled());
    const generic = render(<CategoryGlyph icon={null} />).container;
    expect(glyphSrc(container)).toBe(glyphSrc(generic));
  });

  it('shows the status label and opens the details on click', async () => {
    vi.mocked(getServiceCategoryIcon).mockResolvedValue('music');
    const { onOpen, user } = setup();
    expect(screen.getByText('مقبول')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /حصة جيتار/ }));
    expect(onOpen).toHaveBeenCalledWith('b1');
  });

  it('keeps accept / decline on a provider pending request, with the progress line', async () => {
    vi.mocked(getServiceCategoryIcon).mockResolvedValue('programming');
    const onAccept = vi.fn();
    const onDecline = vi.fn();
    const pending = booking({
      status: 'PENDING',
      myRole: 'PROVIDER',
      expiresAt: new Date(Date.now() + 5 * HOUR).toISOString(),
    });
    const { user } = setup({ booking: pending, featured: true, onAccept, onDecline });
    expect(screen.getByRole('list', { name: 'مراحل الحجز' })).toBeInTheDocument();
    expect(screen.getByText(/يُلغى تلقائياً إن لم ترد خلال/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'اقبل' }));
    await user.click(screen.getByRole('button', { name: 'ارفض' }));
    expect(onAccept).toHaveBeenCalledWith(pending);
    expect(onDecline).toHaveBeenCalledWith(pending);
  });

  it('asks the receiver to review delivered work', async () => {
    vi.mocked(getServiceCategoryIcon).mockResolvedValue('design');
    const { onOpen, user } = setup({ booking: booking({ status: 'DELIVERED' }), featured: true });
    await user.click(screen.getByRole('button', { name: 'مراجعة وتأكيد' }));
    expect(onOpen).toHaveBeenCalledWith('b1');
  });
});
