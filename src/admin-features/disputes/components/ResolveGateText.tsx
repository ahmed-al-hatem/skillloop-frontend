import { cn } from '@/shared/lib/cn';
import { RESOLVE_GATE_TEXT } from '../constants';
import { formatCountdown, useCountdown } from '../hooks/useCountdown';

export type ResolveGate = keyof typeof RESOLVE_GATE_TEXT;

export type ResolveGateTextProps = {
  id: string;
  gate: ResolveGate;
  /** End of the provider's reply window, for the countdown while `locked`. */
  dueAt?: string;
};

/** Why «حل النزاع» is (not yet) available, next to the button. */
export function ResolveGateText({ id, gate, dueAt }: ResolveGateTextProps) {
  // Time left in the reply window, for the lock text (🟡 due date; hidden without it).
  const remaining = useCountdown(gate === 'locked' ? dueAt : undefined);

  return (
    <p
      id={id}
      className={cn(
        'text-sm',
        gate === 'ready' && 'text-success',
        gate === 'offline' && 'text-warning',
        (gate === 'locked' || gate === 'incomplete') && 'text-muted-foreground',
      )}
    >
      {RESOLVE_GATE_TEXT[gate]}
      {gate === 'locked' && remaining ? (
        <>
          {' '}
          متبقٍ{' '}
          <span dir="ltr" className="font-latin tabular-nums">
            {formatCountdown(remaining)}
          </span>
          .
        </>
      ) : null}
    </p>
  );
}
