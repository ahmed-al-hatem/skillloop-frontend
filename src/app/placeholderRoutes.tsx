import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { PlaceholderPage } from './pages/PlaceholderPage';

/**
 * Public pages that are linked from the header, footer or home page but not built yet.
 * They render inside MainLayout (header + footer stay visible) instead of a 404.
 *
 * When a feature builds one of these pages: delete its line here and spread the feature's
 * routes in router.tsx as usual. Nothing else changes.
 */
const planned: { path: string; title: string }[] = [
  // Owned by the auth feature: remove these two when the login / register screens land.
  { path: ROUTES.login, title: 'تسجيل الدخول' },
  { path: ROUTES.register, title: 'إنشاء حساب' },

  { path: ROUTES.skills, title: 'استكشف المهارات' },
  { path: ROUTES.user(':id'), title: 'الملف الشخصي للعضو' },
  { path: ROUTES.profile, title: 'ملفي الشخصي' },
  { path: ROUTES.newService, title: 'أضف خدمة جديدة' },
  { path: ROUTES.wallet, title: 'المحفظة والرصيد' },
  { path: ROUTES.notifications, title: 'الإشعارات' },
  { path: ROUTES.help, title: 'مركز المساعدة' },
  { path: ROUTES.privacy, title: 'سياسة الخصوصية' },
  { path: ROUTES.terms, title: 'الشروط والأحكام' },
  { path: ROUTES.cancellationPolicy, title: 'سياسة الإلغاء والاسترداد' },
];

export const placeholderRoutes: RouteObject[] = planned.map(({ path, title }) => ({
  path,
  element: <PlaceholderPage title={title} />,
}));
