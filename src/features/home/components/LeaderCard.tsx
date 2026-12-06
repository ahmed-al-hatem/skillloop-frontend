import { Link } from 'react-router';
import { Avatar } from '@/shared/components/ui/Avatar';
import arrowLeftUrl from '../assets/arrow-left-primary.svg';
import type { LoopLeader } from '../content/home.content';

export type LeaderCardProps = {
  leader: LoopLeader;
};

/**
 * One «رواد ال Loop» card. The photo row fills the card's height and the button sits at the
 * bottom, so cards of a row line up whatever the length of the name or the skill.
 */
export function LeaderCard({ leader }: LeaderCardProps) {
  return (
    <article className="flex h-full w-full flex-col gap-4 rounded-[21px] bg-surface px-4 pt-5 pb-[11px] shadow-lift">
      <div className="flex flex-1 items-center gap-3">
        <Avatar
          name={leader.name}
          src={leader.photoUrl}
          decorative
          className="size-[100px] shrink-0 text-4xl"
        />
        <div className="flex min-w-0 flex-col gap-2">
          <h3 className="text-xl leading-7 font-bold tracking-tight text-balance text-foreground">
            {leader.name}
          </h3>
          <p className="text-base leading-6 text-foreground">{leader.skill}</p>
        </div>
      </div>
      <Link
        // Opens the leader's dialog on the home page itself (see `FeaturedProvidersSection`).
        to={`?${new URLSearchParams({ leader: leader.slug })}`}
        preventScrollReset
        aria-label={`عرض تفاصيل ${leader.name}`}
        className="inline-flex h-[47px] w-full items-center justify-center gap-2 rounded-[14px] px-4 text-base leading-6 font-bold text-primary transition-colors hover:bg-accent"
      >
        عرض التفاصيل
        <img
          src={arrowLeftUrl}
          width={16}
          height={16}
          alt=""
          aria-hidden="true"
          className="size-4 ltr:rotate-180"
        />
      </Link>
    </article>
  );
}
