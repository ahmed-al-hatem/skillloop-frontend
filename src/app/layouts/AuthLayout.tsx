import { Outlet } from 'react-router';
import { AuthBrandPanel, AuthTerms } from '@/features/auth';
import logoOnDarkUrl from '@/shared/assets/brand/logo-on-dark.svg';
import logoOnLightUrl from '@/shared/assets/brand/logo-on-light.svg';
import arrowLimeUrl from './assets/auth-arrow-lime-corner.svg';
import arrowPurpleUrl from './assets/auth-arrow-purple-page.svg';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import { ThemeToggle } from '@/shared/components/ThemeToggle';

/**
 * Login, register, password and email screens (Figma). `lg+`: the form on the start side (right)
 * and the photo panel on the end side (left); a route picks the photo with `handle: { authHero }`.
 * Two Figma arrows sit on the page corners. Below `lg`: one column, no photo. The logo is on top
 * of the form at every size, and the terms line under it.
 */
export function AuthLayout() {
  return (
    <div className="relative grid min-h-dvh overflow-hidden bg-surface text-foreground lg:grid-cols-2">
      <img
        src={arrowLimeUrl}
        width={78}
        height={98}
        alt=""
        className="pointer-events-none absolute start-0 top-0 hidden lg:block"
      />
      <img
        src={arrowPurpleUrl}
        width={154}
        height={162}
        alt=""
        className="pointer-events-none absolute end-[41.5%] bottom-0 hidden lg:block"
      />

      <div className="relative flex flex-col items-center px-4 pt-16 pb-8 sm:px-8 lg:py-10">
        <div className="absolute end-4 top-4 sm:end-8">
          <ThemeToggle />
        </div>
        <div className="flex w-full max-w-[381px] flex-1 flex-col justify-center">
          <img
            src={logoOnDarkUrl}
            alt="SkillLoop"
            className="mx-auto mb-6 h-12 w-auto light:hidden"
          />
          <img
            src={logoOnLightUrl}
            alt="SkillLoop"
            className="mx-auto mb-6 hidden h-12 w-auto light:block"
          />
          <main>
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </main>
          <AuthTerms className="mt-6" />
        </div>
      </div>
      <AuthBrandPanel className="sticky top-0 hidden h-dvh lg:flex" />
    </div>
  );
}
