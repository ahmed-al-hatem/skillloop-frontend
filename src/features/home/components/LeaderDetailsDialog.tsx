import { useId } from 'react';
import { Link } from 'react-router';
import { CategoryGlyph } from '@/features/categories';
import { Avatar } from '@/shared/components/ui/Avatar';
import { ROUTES } from '@/shared/constants/routes';
import { useModalDialog } from '@/shared/hooks/useModalDialog';
import { cn } from '@/shared/lib/cn';
import type { LoopLeader } from '../content/home.content';

const CLOCK = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2';
const MODE = 'M3 5h18v11H3zM8 20h8M12 16v4';

export type LeaderDetailsDialogProps = {
  /** Open while set (`?leader=<slug>`). */
  leader: LoopLeader | undefined;
  onClose: () => void;
};

/**
 * A «رواد ال Loop» leader: short profile and the session they offer. Static page content (see
 * `LOOP_LEADERS`), shaped like the service details dialog: full screen on phones, centered panel
 * on larger screens. There is nothing to book yet, so the action browses the same category.
 */
export function LeaderDetailsDialog({ leader, onClose }: LeaderDetailsDialogProps) {
  const open = Boolean(leader);
  const dialogProps = useModalDialog({ open, onOpenChange: (next) => !next && onClose() });
  const titleId = useId();

  if (!leader) return null;
  const { session } = leader;

  return (
    <dialog
      {...dialogProps}
      aria-modal="true"
      aria-labelledby={titleId}
      className={cn(
        'fixed inset-0 m-0 flex size-full max-h-none max-w-none items-center justify-center overflow-clip bg-transparent p-0 text-foreground sm:p-6',
        'backdrop:bg-background/75 light:backdrop:bg-foreground/45',
      )}
    >
      <div
        className={cn(
          'relative flex h-dvh w-full flex-col overflow-hidden bg-surface text-start shadow-2xl',
          'sm:h-auto sm:max-h-[min(880px,calc(100dvh-3rem))] sm:max-w-[640px] sm:rounded-[24px]',
          'transition-[opacity,translate,scale] duration-modal ease-spring motion-reduce:transition-none',
          'starting:translate-y-3 starting:scale-97 starting:opacity-0',
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className={cn(
            'absolute end-4 top-4 z-10 flex size-10 items-center justify-center rounded-xl bg-surface/80 text-foreground backdrop-blur-sm',
            'transition-colors duration-micro hover:bg-surface focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none',
          )}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            aria-hidden="true"
            className="size-5"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {/* Same header as the service details dialog: band, faded category icon, chips, title. */}
          <header className="relative overflow-hidden bg-band px-5 pt-5 pb-6 sm:px-6">
            <CategoryGlyph
              icon={leader.category.slug}
              className="pointer-events-none absolute end-4 -bottom-6 size-32 -rotate-12 opacity-15"
            />
            <div className="relative flex flex-wrap items-center gap-2 pe-12">
              <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface ps-2 pe-3 text-sm font-bold">
                <CategoryGlyph icon={leader.category.slug} className="size-5" />
                {leader.category.name}
              </span>
              <span className="inline-flex h-8 items-center rounded-full bg-surface/70 px-3 text-sm">
                {session.format}
              </span>
            </div>
            <h2
              id={titleId}
              className="relative mt-3 text-xl leading-snug font-bold text-balance sm:text-2xl"
            >
              {session.title}
            </h2>
          </header>

          <div className="flex flex-col gap-6 px-5 py-5 sm:px-6">
            <section
              aria-label="مقدّم الجلسة"
              className="flex flex-col gap-3 rounded-2xl border border-border-subtle p-3"
            >
              <div className="flex items-center gap-3">
                <Avatar
                  name={leader.name}
                  src={leader.photoUrl}
                  decorative
                  className="size-14 text-xl"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-bold">{leader.name}</span>
                  {/* The leader mark: quiet, in the brand purple, instead of a loud pill. */}
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-current">
                      <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z" />
                    </svg>
                    من رواد ال Loop
                  </span>
                </div>
              </div>
              <p className="text-sm leading-7 text-foreground/85">{leader.bio}</p>
            </section>

            <ul aria-label="تفاصيل الجلسة" className="flex flex-wrap justify-center gap-2.5">
              {[
                { key: 'duration', icon: CLOCK, value: session.duration },
                { key: 'mode', icon: MODE, value: session.mode },
              ].map((fact) => (
                <li
                  key={fact.key}
                  className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-band/60 px-3 py-2"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="size-5"
                    >
                      <path d={fact.icon} />
                    </svg>
                  </span>
                  <span className="text-sm font-bold">{fact.value}</span>
                </li>
              ))}
            </ul>

            <section aria-labelledby="leader-about-title" className="flex flex-col gap-2">
              <h3 id="leader-about-title" className="text-base font-bold">
                عن الجلسة
              </h3>
              <p className="text-[15px] leading-8 text-foreground/85">{session.about}</p>
            </section>

            <section aria-labelledby="leader-outcomes-title" className="flex flex-col gap-2">
              <h3 id="leader-outcomes-title" className="text-base font-bold">
                ماذا ستتعلّم؟
              </h3>
              <ul className="flex flex-col gap-2">
                {session.outcomes.map((outcome) => (
                  <li key={outcome} className="flex gap-2 text-[15px] leading-7">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="mt-1.5 size-4 shrink-0 text-primary"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    {outcome}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <footer className="flex shrink-0 flex-col gap-2 border-t border-border-subtle bg-surface px-5 pt-3 pb-5 sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-4">
          <p className="text-[13px] leading-6 text-muted-foreground sm:flex-1">
            مواعيد الجلسات القادمة تُعلن قريباً. وإلى ذلك الحين، اكتشف مهارات مشابهة من أعضاء
            SkillLoop.
          </p>
          <Link
            to={{ pathname: ROUTES.skills, search: `?category=${leader.category.slug}` }}
            className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-primary px-5 text-[15px] font-bold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none"
          >
            استكشف مهارات {leader.category.name}
          </Link>
        </footer>
      </div>
    </dialog>
  );
}
