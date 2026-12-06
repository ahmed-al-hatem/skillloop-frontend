import type { AdminNavPhase } from '../nav.config';

export type PhaseTagProps = {
  phase: Exclude<AdminNavPhase, 'v1'>;
};

/** User-facing availability label for planned entries. */
export function PhaseTag({ phase }: PhaseTagProps) {
  if (phase === 'later') return <span className="text-[11px] text-subtle-foreground">لاحقاً</span>;
  return (
    <span className="rounded-md border border-input px-1.5 font-sans text-[10px] leading-4.5 font-semibold text-soft-foreground">
      قريباً
    </span>
  );
}
