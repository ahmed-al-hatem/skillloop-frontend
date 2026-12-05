// Public API of the services feature. Other code imports ONLY from '@/features/services'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export type { MyServicesParams } from './api/services.api';
export {
  servicesKeys,
  useChangeServiceStatus,
  useCreateService,
  useMyServices,
  usePriceQuote,
  useSearchServices,
  useService,
  useUpdateService,
} from './api/services.queries';
export { MyServiceCard, type MyServiceCardProps } from './components/MyServiceCard';
export {
  ServiceCard as ServiceListCard,
  type ServiceCardProps as ServiceListCardProps,
} from './components/ServiceCard';
export { DeferredServiceDetailsDialog as ServiceDetailsDialog } from './components/DeferredServiceDetailsDialog';
export type { ServiceDetailsDialogProps } from './components/ServiceDetailsDialog';
export {
  ServiceWizardDialog,
  type ServiceWizardDialogProps,
} from './components/ServiceWizardDialog';
export { activeServicesCount, categoryLabel, priceUnitLabel } from './lib/serviceLabels';
export { servicesRoutes } from './routes';
export {
  CreateServiceRequestSchema,
  MAX_ACTIVE_SERVICES,
  SESSION_DURATIONS,
  UpdateServiceRequestSchema,
  type CreateServiceRequest,
  type PriceQuote,
  type PriceQuoteParams,
  type UpdateServiceRequest,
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
