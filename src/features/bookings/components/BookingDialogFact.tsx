import { cn } from '@/shared/lib/cn';
import { FACT_ICONS, type FactIconName } from '../lib/dialogIcons';
import { DuoIcon } from './DuoIcon';

export type BookingDialogFactProps = {
  icon: FactIconName;
  /** `accent`: where the points or the time go. `muted`: what can't be undone. */
  tone: 'accent' | 'muted';
  text: string;
  /** A part of `text` shown in bold (e.g. «150 نقطة»). */
  emphasis?: string;
};

/** One short fact under a dialog's summary, on a soft tinted row. */
export function BookingDialogFact({ icon, tone, text, emphasis }: BookingDialogFactProps) {
  const at = emphasis ? text.indexOf(emphasis) : -1;
  return (
    <p
      className={cn(
        'flex items-start gap-2.5 rounded-2xl px-3.5 py-2.5 text-[13px] leading-[1.65]',
        tone === 'accent' ? 'bg-accent text-foreground' : 'bg-muted text-soft-foreground',
      )}
    >
      <DuoIcon
        icon={FACT_ICONS[icon]}
        className={cn(
          'mt-0.5 size-[18px]',
          tone === 'accent' ? 'text-primary' : 'text-muted-foreground',
        )}
      />
      <span>
        {at < 0 || !emphasis ? (
          text
        ) : (
          <>
            {text.slice(0, at)}
            <b className="font-bold">{emphasis}</b>
            {text.slice(at + emphasis.length)}
          </>
        )}
      </span>
    </p>
  );
}
