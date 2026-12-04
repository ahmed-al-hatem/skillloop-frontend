import { cn } from '@/shared/lib/cn';
import type { ScrollSide } from '../hooks/useScrollOverflow';

export type ScrollArrowProps = {
  side: ScrollSide;
  visible: boolean;
  onClick: () => void;
  label: string;
};

/**
 * Bare chevron over the faded edge of the categories bar: no circle or shadow, the fade
 * already says "more". Purple in the light theme, white in the dark one.
 * Points toward its side in both reading directions. Shown only while more chips hide on
 * that side. Phones don't get arrows: swiping the bar is the natural gesture there.
 */
export function ScrollArrow({ side, visible, onClick, label }: ScrollArrowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible || undefined}
      className={cn(
        'absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 items-center justify-center rounded-[10px] sm:flex',
        'text-foreground light:text-primary',
        'transition-[opacity,scale,background-color] duration-micro hover:bg-accent active:scale-95',
        'focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none',
        side === 'end' ? 'end-0' : 'start-0',
        visible ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    >
      <svg
        viewBox="0 0 44 44"
        fill="none"
        stroke="currentColor"
        strokeWidth={3.67}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn('size-9', side === 'start' ? 'ltr:rotate-180' : 'rtl:rotate-180')}
      >
        {/* Figma chevron path, pointing right; rotated to point toward `side`. */}
        <path d="m18 14.5 8 7.5-8 7.5" />
      </svg>
    </button>
  );
}
