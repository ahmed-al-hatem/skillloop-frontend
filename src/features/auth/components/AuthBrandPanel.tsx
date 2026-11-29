import logoOnPrimaryUrl from '@/shared/assets/brand/logo-on-primary.svg';
import { cn } from '@/shared/lib/cn';
import { authStrings } from '../auth.strings';

export type AuthBrandPanelProps = { className?: string };

/**
 * Brand side of the auth screens: brand colours instead of the Figma photo, which still shows
 * the old "HOUR-SHARE" identity (plan §2.2). Replace it when UX sends a new image.
 */
export function AuthBrandPanel({ className }: AuthBrandPanelProps) {
  return (
    <aside
      className={cn(
        'relative isolate flex flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground',
        className,
      )}
    >
      {/* Decorative rings: the "loop" of SkillLoop. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <span className="absolute -end-32 -top-32 size-[28rem] rounded-full border-[3rem] border-primary-foreground/10" />
        <span className="absolute -start-24 -bottom-40 size-[34rem] rounded-full border-[4rem] border-secondary/20" />
        <span className="absolute end-16 bottom-24 size-4 rounded-full bg-secondary" />
      </div>

      <img src={logoOnPrimaryUrl} alt="SkillLoop" className="h-10 w-auto self-start" />

      <div className="max-w-lg">
        <p className="text-4xl leading-tight font-bold xl:text-5xl">
          {authStrings.layout.headline}
        </p>
        <p className="mt-4 text-lg leading-relaxed text-primary-foreground/85">
          {authStrings.layout.body}
        </p>
      </div>
    </aside>
  );
}
