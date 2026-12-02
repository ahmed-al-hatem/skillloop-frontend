import { cn } from '@/shared/lib/cn';
import { authStrings } from '../auth.strings';

const t = authStrings.layout;

export type AuthTermsProps = { className?: string };

/** «بالمتابعة، أنت توافق على شروط خدمة SkillLoop…» under the auth forms (Figma). */
export function AuthTerms({ className }: AuthTermsProps) {
  return (
    <p className={cn('text-center text-sm leading-5 text-muted-foreground', className)}>
      {t.termsBefore} <span className="font-bold text-foreground">SkillLoop</span> {t.termsAfter}
    </p>
  );
}
