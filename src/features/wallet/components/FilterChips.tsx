import { cn } from '@/shared/lib/cn';
import { WALLET_DUO, type WalletDuoIcon } from '../lib/walletDuoIcons';
import { WalletDuoIconSvg } from './WalletDuoIconSvg';

export type FilterChipsProps<V extends string> = {
  /** Accessible name of the group, e.g. «تصفية حسب النوع». */
  label: string;
  /** `icon` is optional; when the options have icons, «الكل» gets one too. */
  options: { value: V; label: string; icon?: WalletDuoIcon }[];
  /** `null` = «الكل». */
  value: V | null;
  onChange: (value: V | null) => void;
};

/** «الكل» + one toggle chip per option. Scrolls sideways on small screens. */
export function FilterChips<V extends string>({
  label,
  options,
  value,
  onChange,
}: FilterChipsProps<V>) {
  const withIcons = options.some((o) => o.icon);
  const chips = [
    { value: null, label: 'الكل', icon: withIcons ? WALLET_DUO.all : undefined },
    ...options,
  ];

  return (
    <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto p-0.5 pb-1.5">
      {chips.map((chip) => {
        const on = chip.value === value;
        return (
          <button
            key={chip.value ?? 'all'}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(chip.value)}
            className={cn(
              'inline-flex h-9 flex-none items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors duration-micro',
              on
                ? 'border-primary/35 bg-accent text-primary shadow-service'
                : 'border-border bg-surface text-foreground hover:bg-accent/60',
            )}
          >
            {chip.icon && <WalletDuoIconSvg icon={chip.icon} className="size-4.5" />}
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
