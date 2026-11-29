import { cn } from '@/shared/lib/cn';
import businessUrl from '../assets/cat-business.svg';
import designUrl from '../assets/cat-design.svg';
import languagesUrl from '../assets/cat-languages.svg';
import musicUrl from '../assets/cat-music.svg';
import programmingUrl from '../assets/cat-programming.svg';

/** Figma artwork per `Category.icon` key. Keys the design doesn't cover fall back to a letter tile. */
const ICONS: Record<string, string> = {
  business: businessUrl,
  design: designUrl,
  languages: languagesUrl,
  music: musicUrl,
  programming: programmingUrl,
};

export type CategoryIconProps = {
  icon: string | null;
  /** Used for the fallback letter. */
  name: string;
  className?: string;
};

export function CategoryIcon({ icon, name, className }: CategoryIconProps) {
  const url = icon ? ICONS[icon] : undefined;
  if (url) {
    return <img src={url} alt="" aria-hidden="true" className={cn('h-[72px] w-auto', className)} />;
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-[72px] items-center justify-center rounded-full bg-accent text-3xl font-bold text-primary',
        className,
      )}
    >
      {Array.from(name.trim())[0] ?? '?'}
    </span>
  );
}
