import moonUrl from '@/shared/assets/icons/moon.svg';
import sunUrl from '@/shared/assets/icons/sun.svg';
import { Tooltip } from '@/shared/components/ui/Tooltip';
import { useTheme } from '@/shared/hooks/useTheme';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === 'light';
  const label = isLight ? 'التبديل إلى الوضع الداكن' : 'التبديل إلى الوضع الفاتح';

  return (
    <Tooltip content={label} side="bottom">
      <button
        type="button"
        aria-label={label}
        onClick={toggleTheme}
        className="flex size-8.5 items-center justify-center rounded-[9px] text-muted-foreground transition-colors duration-micro hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none pointer-coarse:size-11"
      >
        <img src={isLight ? moonUrl : sunUrl} alt="" className="size-6" />
      </button>
    </Tooltip>
  );
}
