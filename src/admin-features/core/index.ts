// Public API of the admin core (shell). Other code imports ONLY from '@/admin-features/core'.
export { IdFilter } from './components/IdFilter';
export { adminAuthHandlers } from './hooks/useAdminAuthEvent';
export {
  adminNav,
  adminNavGroups,
  type AdminNavBadge,
  type AdminNavGroup,
  type AdminNavIcon,
  type AdminNavItem,
  type AdminNavPhase,
} from './nav.config';
export { adminRoutes, type AdminRouteHandle } from './routes';
