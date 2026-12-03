import type { ProfileCategory } from '../schemas/profile.schema';
import { ProfileCategoryChip } from './ProfileCategoryChip';

export type PublicSkillsProps = {
  categories: readonly ProfileCategory[];
};

/**
 * «المهارات» on the public profile (PROF-06): the skill categories the member added. The current
 * contract has no offer/learn split (`kind`), so they are one list. Hidden when there are none.
 */
export function PublicSkills({ categories }: PublicSkillsProps) {
  if (categories.length === 0) return null;

  return (
    <section
      aria-labelledby="public-skills"
      className="flex flex-col gap-3 rounded-[14px] border border-border bg-surface-raised p-5"
    >
      <h2 id="public-skills" className="text-lg font-bold">
        المهارات
      </h2>
      <ul className="flex flex-wrap gap-2">
        {categories.map((item) => (
          <li key={item.id}>
            <ProfileCategoryChip item={item} plain />
          </li>
        ))}
      </ul>
    </section>
  );
}
