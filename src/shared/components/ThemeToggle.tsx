import moonUrl from '@/shared/assets/icons/moon.svg';
import sunUrl from '@/shared/assets/icons/sun.svg';
import { Tooltip } from '@/shared/components/ui/Tooltip';
import { useTheme } from '@/shared/hooks/useTheme';
import { cn } from '@/shared/lib/cn';

export type ThemeToggleProps = {
  /** Overrides the button's size and shape, e.g. to match the other icons of a toolbar. */
  className?: string;
};

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === 'light';
  const label = isLight ? 'التبديل إلى الوضع الداكن' : 'التبديل إلى الوضع الفاتح';

  return (
    <Tooltip content={label} side="bottom">
      <button
        type="button"
        aria-label={label}
        onClick={toggleTheme}
        className={cn(
          'flex size-8.5 items-center justify-center rounded-[9px] text-muted-foreground transition-colors duration-micro hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none pointer-coarse:size-11',
          className,
        )}
      >
        <img src={isLight ? moonUrl : sunUrl} width={24} height={24} alt="" className="size-6" />
      </button>
    </Tooltip>
  );
}
