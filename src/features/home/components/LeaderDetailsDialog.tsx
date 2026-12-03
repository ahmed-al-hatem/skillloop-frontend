import { useId } from 'react';
import { Link } from 'react-router';
import { Avatar } from '@/shared/components/ui/Avatar';
import { ROUTES } from '@/shared/constants/routes';
import { useModalDialog } from '@/shared/hooks/useModalDialog';
import { cn } from '@/shared/lib/cn';
import type { LoopLeader } from '../content/home.content';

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
          <header className="flex items-center gap-4 bg-band px-5 pe-16 pt-6 pb-6 sm:px-6">
            <Avatar
              name={leader.name}
              src={leader.photoUrl}
              decorative
              className="size-20 shrink-0 text-3xl ring-4 ring-surface sm:size-24"
            />
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="inline-flex h-7 w-fit items-center rounded-full bg-secondary px-3 text-xs font-extrabold text-secondary-foreground">
                من رواد ال Loop
              </span>
              <h2 id={titleId} className="text-xl leading-snug font-bold sm:text-2xl">
                {leader.name}
              </h2>
              <p className="text-sm text-muted-foreground sm:text-[15px]">{leader.skill}</p>
            </div>
          </header>

          <div className="flex flex-col gap-6 px-5 py-5 sm:px-6">
            <section aria-labelledby="leader-bio-title" className="flex flex-col gap-2">
              <h3 id="leader-bio-title" className="text-base font-bold">
                نبذة
              </h3>
              <p className="text-[15px] leading-8 text-foreground/85">{leader.bio}</p>
            </section>

            <section
              aria-labelledby="leader-session-title"
              className="flex flex-col gap-4 rounded-2xl border border-border-subtle p-4"
            >
              <h3 id="leader-session-title" className="text-lg leading-snug font-bold">
                {session.title}
              </h3>
              <ul aria-label="تفاصيل الجلسة" className="flex flex-wrap gap-2">
                {[session.format, session.duration, session.mode].map((fact) => (
                  <li
                    key={fact}
                    className="inline-flex h-8 items-center rounded-full bg-muted px-3 text-sm"
                  >
                    {fact}
                  </li>
                ))}
              </ul>
              <p className="text-[15px] leading-8 text-foreground/85">{session.about}</p>
              <div className="flex flex-col gap-2">
                <h4 className="text-[15px] font-bold">ماذا ستتعلّم؟</h4>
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
              </div>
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
