import { adminBookings } from '@/mocks/admin-bookings';
import { peopleById } from '@/mocks/people';
import { mockServices } from '@/mocks/services';
import { ServiceSchema } from '../schemas/service.schema';

export const serviceFixtures = mockServices.map((service) =>
  ServiceSchema.parse({
    ...service,
    bookingsCount:
      service.completedCount +
      adminBookings.filter(
        ({ serviceId, status }) => serviceId === service.id && status !== 'COMPLETED',
      ).length,
    isHidden: service.status !== 'ARCHIVED' && peopleById.get(service.provider.id)?.suspended,
  }),
);
