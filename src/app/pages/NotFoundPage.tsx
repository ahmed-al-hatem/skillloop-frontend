import { motion, useReducedMotion, type Transition } from 'motion/react';
import { Link, useNavigate } from 'react-router';
import { Coin3D } from '@/features/wallet';
import logoOnDarkUrl from '@/shared/assets/brand/logo-on-dark.svg';
import logoOnLightUrl from '@/shared/assets/brand/logo-on-light.svg';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';

/** Same motion as the welcome points coin: sway to show the edge, then a full turn. */
const TURN = { rotateY: [-28, 28, -28, 332] };
const TURN_TIMING: Transition = {
  duration: 5,
  times: [0, 0.35, 0.7, 1],
  repeat: Infinity,
  ease: 'easeInOut',
};
const FLOAT: Transition = { duration: 2.5, repeat: Infinity, ease: 'easeInOut' };

const action =
  'inline-flex h-13 items-center justify-center gap-2.5 rounded-xl px-6 font-bold transition-colors duration-micro focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/**
 * Any URL no route matches, full screen outside `MainLayout`: its own small header, no footer.
 * The zero of "404" is the 3D points coin, sized in `em` so it
 * matches the height of the digits at every font size.
 */
export function NotFoundPage() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  return (
    <div className="flex min-h-dvh flex-col bg-surface bg-page-wash bg-size-[100%_560px] bg-no-repeat text-foreground">
      <title>الصفحة غير موجودة · SkillLoop</title>
      {/* Its own small header, no footer: the page stands alone (design). */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <Link to={ROUTES.home} className="shrink-0 rounded-md">
          <img
            src={logoOnDarkUrl}
            width={178}
            height={47}
            alt="SkillLoop — الرئيسية"
            className="h-[34px] w-auto lg:h-10 light:hidden"
          />
          <img
            src={logoOnLightUrl}
            width={178}
            height={47}
            alt="SkillLoop — الرئيسية"
            className="hidden h-[34px] w-auto lg:h-10 light:block"
          />
        </Link>
        <ThemeToggle />
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-7 px-4 pt-6 pb-20 text-center sm:px-6">
        <div
          dir="ltr"
          aria-hidden="true"
          className="flex items-center justify-center gap-[0.06em] font-latin text-[clamp(7.5rem,20vw,13.75rem)] leading-none font-extrabold tracking-[-0.03em]"
        >
          <span>4</span>
          <span className="relative mx-[0.04em] size-[0.73em] perspective-[4em]">
            <motion.span
              className="absolute start-1/2 -bottom-[0.16em] h-[0.06em] w-[0.5em] -translate-x-1/2 rounded-full bg-black/50 blur-[4px] light:bg-black/20"
              animate={reduceMotion ? undefined : { scaleX: [1, 0.8, 1], opacity: [1, 0.6, 1] }}
              transition={FLOAT}
            />
            <motion.span
              className="block size-full transform-3d"
              animate={reduceMotion ? undefined : { y: ['0em', '-0.05em', '0em'] }}
              transition={FLOAT}
            >
              <motion.span
                className="block size-full transform-3d"
                initial={{ rotateX: 14, rotateY: -28 }}
                animate={reduceMotion ? undefined : TURN}
                transition={TURN_TIMING}
              >
                <Coin3D className="[--coin-depth:0.11em] [--coin-size:0.73em]" />
              </motion.span>
            </motion.span>
          </span>
          <span>4</span>
        </div>

        <div className="flex max-w-xl flex-col items-center gap-4">
          <h1 className="text-[clamp(1.875rem,4vw,2.75rem)] leading-snug font-extrabold">
            يبدو أنك خرجت من اللوب
          </h1>
          <p className="text-lg leading-loose text-muted-foreground">
            الرابط يلي فتحته غير موجود أو اتغيّر. لا تقلق، نقاطك ومهاراتك بأمان. ارجع للرئيسية وكمّل
            من هناك.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to={ROUTES.home}
            className={cn(action, 'bg-primary text-primary-foreground hover:bg-primary/90')}
          >
            <HomeIcon />
            العودة إلى الرئيسية
          </Link>
          <button
            type="button"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(ROUTES.home))}
            className={cn(
              action,
              'border border-input bg-surface hover:bg-accent hover:text-accent-foreground',
            )}
          >
            <BackIcon />
            الرجوع للصفحة السابقة
          </button>
        </div>
      </main>
    </div>
  );
}

function HomeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-5"
    >
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M10 21v-6h4v6" />
    </svg>
  );
}

/** "Back" points to the start side: right in RTL. */
function BackIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-5"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
