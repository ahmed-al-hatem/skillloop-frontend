import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

/** Stagger delays for cards in one row (90ms apart). Pass `index = i % columns`. */
const STAGGER = [
  '',
  '[--reveal-delay:90ms]',
  '[--reveal-delay:180ms]',
  '[--reveal-delay:270ms]',
] as const;

export type RevealProps = {
  children: ReactNode;
  /** The wrapper element: `li` inside a list, `div` elsewhere. */
  as?: 'div' | 'li';
  /**
   * Position in a row of cards, for a short stagger (0 = no delay, max 3). Pass `i % columns`
   * so a long list never waits more than one row's stagger.
   */
  index?: number;
  className?: string;
};

/**
 * Fades its content in with a 16px rise the first time it scrolls into view, then leaves it
 * alone (no replay on scrolling back). The hidden state only applies when the user allows
 * motion (see `[data-reveal]` in `index.css`), and without `IntersectionObserver` the content
 * shows straight away, so nothing ever stays hidden.
 */
export function Reveal({ children, as: Tag = 'div', index = 0, className }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  // No IntersectionObserver (old browsers, jsdom): shown from the start.
  const [shown, setShown] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      // Start once the element's top passes the bottom 8% of the screen.
      { rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shown]);

  return (
    <Tag
      // A union of element tags can't take a single ref type; both are HTMLElements.
      ref={ref as never}
      data-reveal={shown ? 'shown' : 'hidden'}
      className={cn(STAGGER[Math.min(Math.max(index, 0), STAGGER.length - 1)], className)}
    >
      {children}
    </Tag>
  );
}
