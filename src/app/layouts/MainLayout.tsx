import { Outlet } from 'react-router';
import { AccountStatusBanner } from '@/features/auth';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';

/**
 * Layout of every public page: shared header + footer around the page.
 * Public pages are light-only for now (the Figma design is light). `data-theme="light"` here
 * switches the tokens for this subtree only, so the admin dashboard's dark/light toggle is untouched.
 * Pages set their own width, so full-width bands (like the home page sections) are possible.
 */
export function MainLayout() {
  return (
    <div
      data-theme="light"
      className="flex min-h-dvh flex-col overflow-x-clip bg-surface text-foreground"
    >
      <SiteHeader />
      <AccountStatusBanner />
      <main className="flex-1">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
      <SiteFooter />
    </div>
  );
}
