import { cn } from '@/shared/lib/cn';
import { CHECK_ICON, PROFILE_CARD, STEP_ICONS, type ProfileStep } from './completeProfileSteps';
import { ProfileIcon } from './ProfileIcon';

export type CompleteProfileNextStepProps = {
  next: ProfileStep;
  /** The other missing steps («بعدها»). */
  later: readonly ProfileStep[];
  /** The steps already done («أنجزت»). */
  done: readonly ProfileStep[];
};

/** «خطوتك التالية» beside the purple card: the next step, then the rest as chips. */
export function CompleteProfileNextStep({ next, later, done }: CompleteProfileNextStepProps) {
  return (
    <section
      aria-labelledby="next-step-title"
      className={cn(PROFILE_CARD, 'flex flex-col justify-center gap-3 px-5 py-4.5')}
    >
      <h2 id="next-step-title" className="text-base font-bold">
        خطوتك التالية
      </h2>
      <div className="flex items-center gap-3 rounded-[14px] bg-accent px-3 py-2.5">
        <span
          aria-hidden="true"
          className="flex size-8.5 shrink-0 items-center justify-center rounded-[10px] bg-primary text-primary-foreground"
        >
          <ProfileIcon d={STEP_ICONS[next.key]} className="stroke-[2.2]" />
        </span>
        <span className="flex-1 text-sm font-bold">{next.todo}</span>
        <button
          type="button"
          onClick={next.go}
          aria-label={`${next.cta} · ${next.todo}`}
          className="rounded-lg px-2 py-1 text-[13px] font-extrabold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          {next.cta}
        </button>
      </div>
      {later.length > 0 && (
        <>
          <h3 className="text-[12.5px] font-normal text-muted-foreground">بعدها</h3>
          <ul className="-mt-1 flex flex-wrap gap-2">
            {later.map((item) => (
              <li key={item.key}>
                <button
                  type="button"
                  onClick={item.go}
                  className="inline-flex h-7.5 items-center gap-1.5 rounded-full border border-border bg-surface-raised ps-2 pe-2.5 text-[12.5px] font-semibold transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <ProfileIcon d={STEP_ICONS[item.key]} className="size-3.5 text-primary" />
                  {item.todo}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {done.length > 0 && (
        <>
          <h3 className="text-[12.5px] font-normal text-muted-foreground">أنجزت</h3>
          <ul className="-mt-1 flex flex-wrap gap-2">
            {done.map((item) => (
              <li
                key={item.key}
                className="inline-flex h-7.5 items-center gap-1.5 rounded-full bg-secondary/20 ps-2 pe-2.5 text-[12.5px] font-semibold"
              >
                <ProfileIcon d={CHECK_ICON} className="size-3.25 stroke-[2.6] text-success" />
                {item.doneLabel}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
