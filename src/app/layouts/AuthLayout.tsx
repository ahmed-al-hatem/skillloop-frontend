import { Outlet } from 'react-router';
import { AuthBrandPanel } from '@/features/auth';
import logoOnDarkUrl from '@/shared/assets/brand/logo-on-dark.svg';
import logoOnLightUrl from '@/shared/assets/brand/logo-on-light.svg';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import { ThemeToggle } from '@/shared/components/ThemeToggle';

/**
 * Login, register, password and email screens. `lg+`: Figma photo panel at the start (right)
 * and the form at the end; a route picks the photo with `handle: { authHero }`. The form stays
 * first in the DOM. Below `lg`: one column with the
 * logo on top and no photo. Follows the site-wide theme (light by default), with the toggle at
 * the top of the form column.
 */
export function AuthLayout() {
  return (
    <div className="grid min-h-dvh bg-surface text-foreground lg:grid-cols-2">
      <div className="relative flex flex-col px-4 py-8 sm:px-8 lg:py-12">
        <div className="absolute end-4 top-4 sm:end-8">
          <ThemeToggle />
        </div>
        <div className="mx-auto mb-10 lg:hidden">
          <img src={logoOnDarkUrl} alt="SkillLoop" className="h-6.5 w-auto light:hidden" />
          <img src={logoOnLightUrl} alt="SkillLoop" className="hidden h-6.5 w-auto light:block" />
        </div>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col lg:justify-center">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
      <AuthBrandPanel className="sticky top-0 hidden h-dvh lg:order-first lg:block" />
    </div>
  );
}
