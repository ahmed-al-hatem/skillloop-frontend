import { cn } from '@/shared/lib/cn';
import { Link } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';

export type AuthTermsProps = { className?: string };

/** «بالمتابعة، أنت توافق على شروط خدمة SkillLoop…» under the auth forms (Figma). */
export function AuthTerms({ className }: AuthTermsProps) {
  return (
    <p className={cn('text-center text-sm leading-5 text-foreground', className)}>
      بالمتابعة، أنت توافق على{' '}
      <Link to={ROUTES.terms} className="font-bold underline">
        شروط خدمة SkillLoop
      </Link>{' '}
      و{' '}
      <Link to={ROUTES.privacy} className="font-bold underline">
        سياسة الخصوصية
      </Link>
      .
    </p>
  );
}
