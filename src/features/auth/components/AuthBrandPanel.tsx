import { useMatches } from 'react-router';
import { cn } from '@/shared/lib/cn';
import cafeUrl from '../assets/auth-hero-cafe.webp';
import tabletUrl from '../assets/auth-hero-tablet.webp';
import { authStrings } from '../auth.strings';

/** Photos of the Figma auth screens. The rounded inner edge is part of the image. */
const HEROES = {
  cafe: { src: cafeUrl, width: 676, height: 825 },
  tablet: { src: tabletUrl, width: 749, height: 825 },
} as const;

export type AuthHero = keyof typeof HEROES;

/** Route `handle` of an auth page. `authHero` picks the photo (default `cafe`, register uses `tablet`). */
export type AuthRouteHandle = { authHero?: AuthHero };

function useAuthHero(): AuthHero {
  const matches = useMatches();
  for (let i = matches.length - 1; i >= 0; i--) {
    const hero = (matches[i]?.handle as AuthRouteHandle | undefined)?.authHero;
    if (hero) return hero;
  }
  return 'cafe';
}

export type AuthBrandPanelProps = { className?: string };

/**
 * Photo side of the auth screens (Figma), with the headline over the dark bottom of the photo.
 * The photo hugs the outer screen edge and its bottom, so its rounded edge faces the form.
 */
export function AuthBrandPanel({ className }: AuthBrandPanelProps) {
  const hero = HEROES[useAuthHero()];

  return (
    <aside className={cn('relative overflow-hidden', className)}>
      {/*
        `object-right`: the photo's shape is physical (curve on its left), not RTL-aware.
        `lazy`: the panel is hidden below `lg`, so phones never download the photo.
      */}
      <img
        src={hero.src}
        width={hero.width}
        height={hero.height}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-contain object-right-bottom"
      />
      <div className="absolute inset-x-0 bottom-0 flex justify-start p-12 xl:p-16">
        <div className="max-w-md text-primary-foreground text-shadow-lg">
          <p className="text-4xl leading-tight font-bold xl:text-5xl">
            {authStrings.layout.headline}
          </p>
          <p className="mt-4 text-lg leading-relaxed">{authStrings.layout.body}</p>
        </div>
      </div>
    </aside>
  );
}
