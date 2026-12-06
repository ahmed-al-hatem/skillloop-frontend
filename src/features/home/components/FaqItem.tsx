import { useId } from 'react';
import { cn } from '@/shared/lib/cn';
import chevronUrl from '../assets/chevron-down.svg';
import type { Faq } from '../content/home.content';

export type FaqItemProps = {
  faq: Faq;
  isOpen: boolean;
  /** Called on click; the parent decides what opens or closes. */
  onToggle: () => void;
};

/** One accordion row. Controlled: it never keeps its own open state. */
export function FaqItem({ faq, isOpen, onToggle }: FaqItemProps) {
  const id = useId();
  const buttonId = `${id}-button`;
  const panelId = `${id}-panel`;

  return (
    <div className="overflow-hidden rounded-xl bg-band">
      <h3>
        <button
          type="button"
          id={buttonId}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex min-h-[71px] w-full items-center justify-between gap-4 px-5 py-4 text-start text-base leading-6 font-bold text-foreground transition-colors hover:bg-primary/5 md:px-8"
        >
          <span>{faq.question}</span>
          <img
            src={chevronUrl}
            width={20}
            height={20}
            alt=""
            aria-hidden="true"
            className={cn(
              // The icon is drawn near-black: flip it to white in dark mode.
              'size-5 shrink-0 invert transition-transform duration-modal light:invert-0',
              isOpen && 'rotate-180',
            )}
          />
        </button>
      </h3>
      {/* grid-rows 0fr → 1fr animates the height without measuring it. */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        inert={!isOpen}
        className={cn(
          'grid transition-[grid-template-rows] duration-modal ease-out',
          isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-5 leading-7 text-foreground md:px-8">{faq.answer}</p>
        </div>
      </div>
    </div>
  );
}
