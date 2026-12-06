import { cn } from '@/shared/lib/cn';
import { PLUS_ICON, type ProfileStep } from './completeProfileSteps';
import { ProfileIcon } from './ProfileIcon';

/** Circumference of the progress ring (r = 54 in a 128 box). */
const RING = 2 * Math.PI * 54;

export type CompleteProfileHeroProps = {
  doneCount: number;
  total: number;
  /** The first missing step: its hint and a shortcut to it. */
  next: ProfileStep;
};

/** The purple «أكمل ملفك» card: progress bars and ring, and a shortcut to the next step. */
export function CompleteProfileHero({ doneCount, total, next }: CompleteProfileHeroProps) {
  const pct = Math.round((doneCount / total) * 100);

  return (
    <section
      aria-labelledby="complete-title"
      className="relative flex flex-col-reverse items-start gap-5 overflow-hidden rounded-3xl bg-primary px-6.5 py-5 text-primary-foreground shadow-[0_18px_36px_-18px_var(--color-primary)] sm:flex-row sm:items-center"
    >
      <span
        aria-hidden="true"
        className="absolute end-30 -top-27.5 size-55 animate-bubble-a rounded-full bg-primary-foreground/10"
      />
      <span
        aria-hidden="true"
        className="absolute -end-15 -bottom-37.5 size-65 animate-bubble-b rounded-full bg-primary-foreground/7"
      />

      <div className="relative flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 id="complete-title" className="text-base font-extrabold">
            أكمل ملفك
          </h2>
          <b dir="ltr" className="font-latin text-[26px] leading-none font-extrabold">
            {doneCount}/{total}
          </b>
          <span className="text-[13px] opacity-85">خطوات مكتملة</span>
        </div>
        <div
          role="progressbar"
          aria-label="اكتمال الملف"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={doneCount}
          className="flex max-w-90 gap-1.5"
        >
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className={cn(
                'h-2 flex-1 rounded-full',
                i < doneCount ? 'bg-secondary' : 'bg-primary-foreground/30',
              )}
            />
          ))}
        </div>
        <p className="text-[13.5px] leading-relaxed opacity-90">{next.hint}</p>
        <button
          type="button"
          onClick={next.go}
          className="mt-0.5 inline-flex h-10 items-center gap-2 self-start rounded-xl bg-secondary px-4 text-sm font-extrabold text-secondary-foreground hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
        >
          <ProfileIcon d={PLUS_ICON} className="stroke-[2.4]" />
          {next.heroCta}
        </button>
      </div>

      <div aria-hidden="true" className="relative size-26 shrink-0">
        <svg viewBox="0 0 128 128" className="size-full -rotate-90">
          <circle
            cx="64"
            cy="64"
            r="54"
            fill="none"
            strokeWidth="12"
            className="stroke-primary-foreground/20"
          />
          <circle
            cx="64"
            cy="64"
            r="54"
            fill="none"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${((RING * doneCount) / total).toFixed(1)} ${RING.toFixed(1)}`}
            className="stroke-secondary"
          />
        </svg>
        <b
          dir="ltr"
          className="absolute inset-0 flex items-center justify-center font-latin text-2xl font-extrabold"
        >
          {pct}%
        </b>
      </div>
    </section>
  );
}
