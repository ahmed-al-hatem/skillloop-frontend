import type { BookingFlowService } from '@/features/bookings';
import type { Service } from '../schemas/service.schema';
import { priceUnitLabel, SESSION_MODE_LABELS } from './serviceLabels';

/** What the booking step shows about a service: its own fields, labelled like the details. */
export function toBookingService(service: Service): BookingFlowService {
  const facts = [priceUnitLabel(service)];
  if (service.type === 'SESSION' && service.mode) facts.push(SESSION_MODE_LABELS[service.mode]);
  return {
    id: service.id,
    title: service.title,
    pricePoints: service.pricePoints,
    provider: service.provider,
    facts,
  };
}
