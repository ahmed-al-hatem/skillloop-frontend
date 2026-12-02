import { cn } from '@/shared/lib/cn';
import guitarUrl from '../assets/auth-hero-guitar.avif';
import laptopUrl from '../assets/auth-hero-laptop.avif';
import arrowLimeUrl from '../assets/decor/arrow-lime-photo.svg';
import arrowPurpleUrl from '../assets/decor/arrow-purple-photo.svg';
import { authStrings } from '../auth.strings';
import { useAuthRouteHandle } from '../hooks/useAuthRouteHandle';

/**
 * The Figma auth photos. `edge`: a tall photo along the outer screen edge (login). `framed`: a
 * card in the middle of the panel with arrows around it (register, password, email screens).
 */
const HEROES = {
  guitar: { src: guitarUrl, width: 492, height: 796, frame: 'edge', aspect: 'aspect-[492/796]' },
  laptop: { src: laptopUrl, width: 570, height: 608, frame: 'framed', aspect: 'aspect-[570/608]' },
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
  const hero = HEROES[useAuthRouteHandle('authHero') ?? 'laptop'];
  const framed = hero.frame === 'framed';

  return (
    <aside
      className={cn(
        'relative flex items-center',
        // `edge` hugs the outer screen edge: the end side (left) in RTL.
        framed ? 'justify-center p-16' : 'justify-end p-4',
        className,
      )}
    >
      <figure
        className={cn(
          'relative max-h-full',
          hero.aspect,
          framed ? 'w-full max-w-[570px]' : 'h-full max-w-full',
        )}
      >
        {/* `lazy`: the panel is hidden below `lg`, so phones never download the photo. */}
        <img
          src={hero.src}
          width={hero.width}
          height={hero.height}
          alt=""
          loading="lazy"
          decoding="async"
          className={cn('size-full object-cover', framed ? 'rounded-[38px]' : 'rounded-[24px]')}
        />
        <div
          className={cn(
            'absolute inset-0 bg-linear-to-t from-black/90 via-black/35 via-45% to-transparent to-70%',
            framed ? 'rounded-[38px]' : 'rounded-[24px]',
          )}
        />
        <figcaption className="absolute inset-x-0 bottom-0 px-8 pb-[18%] text-[32px] leading-10 font-bold tracking-tight text-white xl:text-[37px] xl:leading-[46px]">
          {authStrings.layout.headline}
        </figcaption>
        {framed && (
          <>
            {/* Positions from Figma, measured from the photo's left edge (`end` in RTL). */}
            <img
              src={arrowPurpleUrl}
              width={185}
              height={273}
              alt=""
              className="pointer-events-none absolute -end-6.5 -top-7"
            />
            <img
              src={arrowLimeUrl}
              width={106}
              height={63}
              alt=""
              className="pointer-events-none absolute end-[47%] -bottom-5"
            />
          </>
        )}
      </figure>
    </aside>
  );
}
