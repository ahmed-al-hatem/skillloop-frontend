import { cn } from '@/shared/lib/cn';
import guitarUrl from '../assets/auth-hero-guitar.avif';
import laptopUrl from '../assets/auth-hero-laptop.avif';
import { authStrings } from '../auth.strings';
import { useAuthRouteHandle } from '../hooks/useAuthRouteHandle';

/** The Figma auth photos: the same 492×796 card along the outer screen edge on every page. */
const HEROES = {
  guitar: { src: guitarUrl, width: 984, height: 1592 },
  laptop: { src: laptopUrl, width: 492, height: 796 },
} as const;

export type AuthHero = keyof typeof HEROES;

/**
 * Route `handle` of an auth page.
 * - `authHero` picks the photo (default `laptop`, login uses `guitar`).
 * - `unverifiedRedirect`: on a guest-only page, where `RedirectIfAuthed` sends a signed-in member
 *   whose email is not verified yet (register → check email), instead of `?next=` or home.
 */
export type AuthRouteHandle = { authHero?: AuthHero; unverifiedRedirect?: string };

export type AuthBrandPanelProps = { className?: string };

/** Photo side of the auth screens (Figma), with the headline over the dark bottom of the photo. */
export function AuthBrandPanel({ className }: AuthBrandPanelProps) {
  const heroName = useAuthRouteHandle('authHero') ?? 'laptop';
  const hero = HEROES[heroName];

  return (
    // The photo hugs the outer screen edge: the end side (left) in RTL.
    <aside className={cn('relative flex items-center justify-end p-4', className)}>
      {heroName === 'guitar' && (
        <link
          rel="preload"
          as="image"
          href={laptopUrl}
          media="(min-width: 64rem)"
          fetchPriority="low"
        />
      )}
      <figure className="relative aspect-[492/796] h-full max-w-full overflow-hidden rounded-2xl">
        {/* `lazy`: the panel is hidden below `lg`, so phones never download the photo. */}
        <img
          src={hero.src}
          width={hero.width}
          height={hero.height}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 via-45% to-transparent to-70%" />
        {/* Figma: 461px wide, 31px from the start edge, ~13% of the height above the bottom. */}
        <figcaption className="absolute inset-x-0 bottom-[13%] ps-8 pe-4 text-[32px] leading-10 font-bold tracking-tight text-white">
          {authStrings.layout.headline}
        </figcaption>
      </figure>
    </aside>
  );
}
