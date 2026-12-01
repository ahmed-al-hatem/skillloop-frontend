import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/shared/lib/cn';

type ItemBase = {
  label: string;
  /** Decorative icon before the label. */
  icon?: ReactNode;
  /** Destructive action (log out, delete): shown in the danger color. */
  danger?: boolean;
};

export type DropdownMenuItem =
  | (ItemBase & { kind: 'link'; to: string })
  | (ItemBase & { kind: 'button'; onSelect: () => void })
  | { kind: 'separator' };

const aligns = {
  /** Menu's end edge lines up with the trigger's end edge (left in RTL). */
  end: 'end-0',
  start: 'start-0',
} as const;

export type DropdownMenuProps = {
  /** Content of the trigger button (an avatar, an icon…). */
  trigger: ReactNode;
  /** Accessible name of the trigger button. */
  triggerLabel: string;
  /** Accessible name of the menu. */
  label: string;
  items: readonly DropdownMenuItem[];
  /** Non-interactive content above the items (e.g. the account name and email). */
  header?: ReactNode;
  align?: keyof typeof aligns;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
};

/**
 * Menu button: a trigger that opens a list of links and actions.
 * Keyboard: Enter / Space / ↓ open on the first item, ↑ on the last · ↑/↓/Home/End move ·
 * Enter / Space activate · Esc closes and returns focus to the trigger · Tab closes.
 * A click outside closes it.
 */
export function DropdownMenu({
  trigger,
  triggerLabel,
  label,
  items,
  header,
  align = 'end',
  className,
  triggerClassName,
  menuClassName,
}: DropdownMenuProps) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);

  const itemCount = items.filter((item) => item.kind !== 'separator').length;

  const openMenu = (index = 0) => {
    setActive(index);
    setOpen(true);
  };
  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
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
      openMenu(event.key === 'ArrowUp' ? itemCount - 1 : 0);
    }
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const last = itemCount - 1;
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
    } else if (event.key === ' ') {
      // Links don't activate on Space by default; menu items should.
      event.preventDefault();
      (event.target as HTMLElement).click();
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
        aria-label={triggerLabel}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onButtonKeyDown}
        className={cn(
          'inline-flex items-center justify-center rounded-full',
          'focus-visible:ring-3 focus-visible:ring-primary/25 focus-visible:outline-none',
          open && 'ring-3 ring-primary/25',
          triggerClassName,
        )}
      >
        {trigger}
      </button>

      {open && (
        <div
          className={cn(
            'absolute top-full z-30 mt-2 w-60 rounded-[14px] border border-border bg-popover p-1.5 text-popover-foreground shadow-lg',
            aligns[align],
            menuClassName,
          )}
        >
          {header && <div className="border-b border-border px-2.5 pt-1.5 pb-2.5">{header}</div>}
          <div
            id={menuId}
            role="menu"
            aria-label={label}
            onKeyDown={onMenuKeyDown}
            className={cn(header && 'pt-1.5')}
          >
            {items.map((item, i) => {
              if (item.kind === 'separator') {
                return (
                  <div key={`separator-${i}`} role="separator" className="my-1.5 h-px bg-border" />
                );
              }

              // Position among the focusable items (separators are skipped).
              const itemIndex = items
                .slice(0, i)
                .filter((other) => other.kind !== 'separator').length;
              const itemProps = {
                ref: (node: HTMLElement | null) => {
                  itemRefs.current[itemIndex] = node;
                },
                role: 'menuitem',
                tabIndex: itemIndex === active ? 0 : -1,
                onPointerMove: () => setActive(itemIndex),
                className: cn(
                  'flex min-h-10 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-start text-sm',
                  'focus:outline-none',
                  item.danger
                    ? 'text-danger focus:bg-danger-muted'
                    : 'focus:bg-accent focus:text-accent-foreground',
                ),
              };
              const content = (
                <>
                  {item.icon && (
                    <span
                      aria-hidden="true"
                      className="flex size-5 shrink-0 items-center justify-center"
                    >
                      {item.icon}
                    </span>
                  )}
                  {item.label}
                </>
              );

              return item.kind === 'link' ? (
                <Link key={item.label} to={item.to} onClick={() => close(false)} {...itemProps}>
                  {content}
                </Link>
              ) : (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    close();
                    item.onSelect();
                  }}
                  {...itemProps}
                >
                  {content}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
