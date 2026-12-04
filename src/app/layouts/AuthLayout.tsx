import { Outlet } from 'react-router';
import { AuthBrandPanel, AuthTerms } from '@/features/auth';
import logoOnDarkUrl from '@/shared/assets/brand/logo-on-dark.svg';
import logoOnLightUrl from '@/shared/assets/brand/logo-on-light.svg';
import arrowLimeUrl from './assets/auth-arrow-lime-corner.svg';
import arrowPurpleUrl from './assets/auth-arrow-purple-page.svg';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import { useScrollToTop } from '@/shared/hooks/useScrollToTop';

/**
 * Login, register, password and email screens (Figma). `lg+`: the form on the start side (right)
 * and the photo panel on the end side (left); a route picks the photo with `handle: { authHero }`.
 * A soft purple wash fades down the page and two Figma arrows sit on its edges. Below `lg`: one
 * column, no photo. The logo is on top of the form at every size, and the terms line under it.
 */
export function AuthLayout() {
  useScrollToTop();
  return (
    <div className="relative grid min-h-dvh overflow-hidden bg-surface bg-linear-to-b from-primary/8 to-transparent text-foreground lg:grid-cols-2">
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

      <div className="relative flex flex-col items-center px-4 py-8 sm:px-8 lg:py-6">
        <div className="flex w-full max-w-[483px] flex-1 flex-col justify-center">
          <img
            src={logoOnDarkUrl}
            width={217}
            height={57}
            alt="SkillLoop"
            className="mx-auto mb-6 h-12 w-auto lg:h-[57px] light:hidden"
          />
          <img
            src={logoOnLightUrl}
            width={217}
            height={57}
            alt="SkillLoop"
            className="mx-auto mb-6 hidden h-12 w-auto lg:h-[57px] light:block"
          />
          <main className="mx-auto w-full max-w-[381px]">
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </main>
          <AuthTerms className="mt-4" />
        </div>
      </div>
      <AuthBrandPanel className="sticky top-0 hidden h-dvh lg:flex" />
    </div>
  );
}
