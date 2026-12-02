import { Link } from 'react-router';
import { Avatar } from '@/shared/components/ui/Avatar';
import arrowLeftUrl from '../assets/arrow-left-primary.svg';
import type { FeaturedProvider } from '../content/home.content';

export type ProviderCardProps = {
  provider: FeaturedProvider;
};

export function ProviderCard({ provider }: ProviderCardProps) {
  return (
    <article className="flex h-full w-full flex-col justify-center gap-4 rounded-[21px] bg-surface px-4 py-[11px] shadow-lift">
      <div className="flex items-center gap-3">
        <Avatar
          name={provider.name}
          src={provider.photoUrl}
          decorative
          className="size-[100px] shrink-0 text-4xl"
        />
        <div className="flex min-w-0 flex-col gap-4">
          <h3 className="text-2xl leading-[34px] font-bold tracking-tight text-balance text-foreground">
            {provider.name}
          </h3>
          <p className="text-lg leading-6 text-foreground">{provider.skill}</p>
        </div>
      </div>
      <Link
        // Opens the details dialog on the home page itself (see `FeaturedProvidersSection`).
        to={`?service=${provider.serviceId}`}
        preventScrollReset
        aria-label={`عرض تفاصيل خدمة ${provider.name}`}
        className="inline-flex h-[47px] w-full items-center justify-center gap-2 rounded-[14px] px-4 text-lg leading-6 font-bold text-primary transition-colors hover:bg-accent"
      >
        عرض التفاصيل
        <img src={arrowLeftUrl} alt="" aria-hidden="true" className="size-4 ltr:rotate-180" />
      </Link>
    </article>
  );
}
