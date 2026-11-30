import { Link } from 'react-router';
import type { UserSummary } from '@/shared/schemas/user-summary.schema';
import { Avatar } from '@/shared/components/ui/Avatar';
import { ROUTES } from '@/shared/constants/routes';
import arrowLeftUrl from '../assets/arrow-left-primary.svg';

export type ProviderCardProps = {
  provider: UserSummary;
  /** The provider's top service title, shown under the name. */
  skill: string;
};

export function ProviderCard({ provider, skill }: ProviderCardProps) {
  return (
    <article className="flex h-full w-full flex-col justify-center gap-4 rounded-[21px] bg-surface px-4 py-[11px] shadow-lift">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-4">
          <h3 className="text-2xl leading-[34px] font-bold tracking-tight text-balance text-foreground">
            {provider.fullName}
          </h3>
          <p className="text-lg leading-6 text-foreground">{skill}</p>
        </div>
        <Avatar
          name={provider.fullName}
          src={provider.photoUrl}
          decorative
          className="size-[100px] text-4xl"
        />
      </div>
      <Link
        to={ROUTES.user(provider.id)}
        aria-label={`الملف الشخصي لـ ${provider.fullName}`}
        className="inline-flex h-[47px] w-full items-center justify-center gap-2 rounded-[14px] px-4 text-lg leading-6 font-bold text-primary transition-colors hover:bg-accent"
      >
        الملف الشخصي
        <img src={arrowLeftUrl} alt="" aria-hidden="true" className="size-4 ltr:rotate-180" />
      </Link>
    </article>
  );
}
