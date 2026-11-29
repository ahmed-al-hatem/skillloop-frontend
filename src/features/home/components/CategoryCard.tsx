import { Link } from 'react-router';
import type { Category } from '@/features/categories';
import { ROUTES } from '@/shared/constants/routes';
import { CategoryIcon } from './CategoryIcon';

export type CategoryCardProps = {
  category: Category;
};

/** A popular category; opens the skills page filtered by it. */
export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      to={{ pathname: ROUTES.skills, search: `?categoryId=${category.id}` }}
      className="flex h-full flex-col items-center justify-center gap-4 rounded-3xl border border-primary/12 bg-surface px-3 py-4 text-center shadow-lg transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xl"
    >
      <CategoryIcon icon={category.icon} name={category.nameAr} />
      <span className="text-lg leading-snug font-bold tracking-tight text-foreground md:text-2xl md:leading-[34px] lg:px-1 lg:whitespace-nowrap">
        {category.nameAr}
      </span>
    </Link>
  );
}
