import { lazy, Suspense } from 'react';
import logoOnDarkUrl from '@/shared/assets/brand/logo-on-dark.svg';
import logoOnLightUrl from '@/shared/assets/brand/logo-on-light.svg';
import { cn } from '@/shared/lib/cn';

// Own chunk: `motion` loads after the page, never in the main bundle.
const AnimatedLogo = lazy(() =>
  import('./AnimatedLogo').then((module) => ({ default: module.AnimatedLogo })),
);

/** `className` sets the size (height + `w-auto`) and spacing; the animated logo keeps it. */
export type AuthLogoProps = { className?: string };

/**
 * Logo on top of the auth forms. Shows the static logo first, then swaps in the animated one
 * (eyes that follow the pointer and shut on password fields) at the same size.
 */
export function AuthLogo({ className }: AuthLogoProps) {
  return (
    <Suspense
      fallback={
        <>
          <img
            src={logoOnDarkUrl}
            width={217}
            height={57}
            alt="SkillLoop"
            className={cn(className, 'light:hidden')}
          />
          <img
            src={logoOnLightUrl}
            width={217}
            height={57}
            alt="SkillLoop"
            className={cn(className, 'hidden light:block')}
          />
        </>
      }
    >
      <AnimatedLogo className={className} />
    </Suspense>
  );
}
