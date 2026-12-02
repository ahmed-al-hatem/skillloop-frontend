import { cn } from '@/shared/lib/cn';

export type FilterChipsProps<V extends string> = {
  /** Accessible name of the group, e.g. «تصفية حسب النوع». */
  label: string;
  options: { value: V; label: string }[];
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
  const chips = [{ value: null, label: 'الكل' }, ...options];

  return (
    <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto pb-0.5">
      {chips.map((chip) => {
        const on = chip.value === value;
        return (
          <button
            key={chip.value ?? 'all'}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(chip.value)}
            className={cn(
              'h-8 flex-none rounded-lg border px-3 text-[12.5px] font-semibold',
              on
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-input text-foreground/85 hover:bg-muted',
            )}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
