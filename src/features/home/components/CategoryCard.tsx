import { Link } from 'react-router';
import { SKILL_CATEGORY_PARAM } from '@/features/categories';
import { ROUTES } from '@/shared/constants/routes';
import type { PopularSkill } from '../content/home.content';

export type CategoryCardProps = {
  skill: PopularSkill;
};

/** A popular skill; opens the skills page filtered by its category. */
export function CategoryCard({ skill }: CategoryCardProps) {
  return (
    <Link
      to={{ pathname: ROUTES.skills, search: `?${SKILL_CATEGORY_PARAM}=${skill.slug}` }}
      className="flex h-full min-w-0 flex-col items-center justify-center gap-4 rounded-[23px] border border-primary/12 bg-surface px-3 py-4 text-center shadow-card transition hover:-translate-y-0.5 hover:border-primary/40"
    >
      <img
        src={skill.iconUrl}
        width={64}
        height={64}
        alt=""
        aria-hidden="true"
        className="size-16 object-contain md:size-20"
      />
      <span className="text-base leading-snug font-bold tracking-tight text-foreground md:text-lg xl:whitespace-nowrap">
        {skill.name}
      </span>
    </Link>
  );
}
