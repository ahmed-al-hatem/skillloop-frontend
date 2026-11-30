// Public API of the services feature. Other code imports ONLY from '@/features/services'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export type { MyServicesParams } from './api/services.api';
export {
  servicesKeys,
  useMyServices,
  usePriceQuote,
  useSearchServices,
} from './api/services.queries';
export { servicesRoutes } from './routes';
export {
  MAX_ACTIVE_SERVICES,
  SESSION_DURATIONS,
  type PriceQuote,
  type PriceQuoteParams,
} from './schemas/service-request.schema';
export {
  ServiceCardSchema,
  ServiceSchema,
  type SearchServicesParams,
  type Service,
  type ServiceCard,
  type ServiceSort,
  type ServiceStatus,
} from './schemas/service.schema';
