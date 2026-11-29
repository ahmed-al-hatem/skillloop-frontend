// Public API of the services feature. Other code imports ONLY from '@/features/services'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export { servicesKeys, useSearchServices } from './api/services.queries';
export {
  ServiceCardSchema,
  type SearchServicesParams,
  type ServiceCard,
  type ServiceSort,
} from './schemas/service.schema';
