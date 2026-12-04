import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import type { SelectOption } from '@/shared/components/ui/Select';
import { cn } from '@/shared/lib/cn';

export type SortMenuProps<V extends string> = {
  options: readonly SelectOption<V>[];
  value: V;
  onChange: (value: V) => void;
  /** Wide screens (lg+) show the current order as text next to the icon; smaller ones keep the icon only. */
  withLabel?: boolean;
  className?: string;
};

/**
 * Compact sort control: an icon button that opens a menu of radio items.
 * The button's accessible name says the current order ("ترتيب النتائج: الأعلى تقييماً").
 * Keyboard: Enter / Space / ↓ open · ↑/↓/Home/End move · Enter / Space pick · Esc / Tab close.
 */
export function SortMenu<V extends string>({
  options,
  value,
  onChange,
  withLabel = false,
  className,
}: SortMenuProps<V>) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectedIndex = Math.max(
    options.findIndex((o) => o.value === value),
    0,
  );
  const current = options[selectedIndex];

  const openMenu = (index = selectedIndex) => {
    setActive(index);
    setOpen(true);
  };
  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };
  const pick = (option: SelectOption<V>) => {
    if (option.value !== value) onChange(option.value);
    close();
  };

  useEffect(() => {
    if (open) itemRefs.current[active]?.focus();
  }, [open, active]);

  // Click outside closes the menu.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const onButtonKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      openMenu(event.key === 'ArrowUp' ? options.length - 1 : selectedIndex);
    }
  };

  const onMenuKeyDown = (event: KeyboardEvent) => {
    const last = options.length - 1;
    const moves: Record<string, () => number> = {
      ArrowDown: () => (active >= last ? 0 : active + 1),
      ArrowUp: () => (active <= 0 ? last : active - 1),
      Home: () => 0,
      End: () => last,
    };
    if (moves[event.key]) {
      event.preventDefault();
      setActive(moves[event.key]());
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      close(false);
    }
  };

  return (
    <div ref={rootRef} className={cn('relative shrink-0', className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`ترتيب النتائج: ${current?.label ?? ''}`}
        title={`ترتيب: ${current?.label ?? ''}`}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onButtonKeyDown}
        className={cn(
          'relative flex size-12 items-center justify-center rounded-[14px] border border-input bg-band text-foreground',
          withLabel && 'lg:w-auto lg:gap-2 lg:ps-3 lg:pe-4',
          'transition-colors duration-micro hover:border-primary/40 hover:text-primary',
          'focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/25 focus-visible:outline-none',
          open && 'border-primary text-primary ring-3 ring-primary/25',
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-6"
        >
          <path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5" />
        </svg>
        {withLabel && (
          <span aria-hidden="true" className="hidden items-center gap-1.5 text-sm lg:flex">
            {current?.label}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cn('size-4 transition-transform duration-micro', open && 'rotate-180')}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        )}
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="ترتيب النتائج"
          onKeyDown={onMenuKeyDown}
          className="absolute end-0 top-full z-30 mt-2 w-52 rounded-[14px] border border-border bg-popover p-1.5 text-popover-foreground shadow-lg"
        >
          <p className="px-2.5 pt-1 pb-1.5 text-xs font-semibold text-muted-foreground">
            ترتيب حسب
          </p>
          {options.map((option, i) => {
            const checked = option.value === value;
            return (
              <button
                key={option.value}
                ref={(node) => {
                  itemRefs.current[i] = node;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                tabIndex={i === active ? 0 : -1}
                onClick={() => pick(option)}
                onPointerMove={() => setActive(i)}
                className={cn(
                  'flex min-h-10 w-full items-center justify-between gap-2 rounded-[10px] px-2.5 text-start text-sm',
                  'focus:bg-accent focus:text-accent-foreground focus:outline-none',
                  checked && 'font-bold text-primary',
                )}
              >
                {option.label}
                {checked && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  >
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
