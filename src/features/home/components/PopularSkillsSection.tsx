import { POPULAR_SKILLS } from '../content/home.content';
import { CategoryCard } from './CategoryCard';

/** "المهارات الأكثر طلباً": fixed marketing content (see `POPULAR_SKILLS`), no API call. */
export function PopularSkillsSection() {
  return (
    <section aria-labelledby="popular-skills-title" className="flex flex-col gap-8">
      <div className="bg-band">
        <div className="mx-auto max-w-[1312px] px-4 py-6 text-center sm:px-6 md:py-8 lg:px-4">
          <h2
            id="popular-skills-title"
            className="text-2xl font-bold tracking-tight text-foreground md:text-4xl md:leading-[50px]"
          >
            المهارات الأكثر طلباً
          </h2>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1312px] px-4 sm:px-6 lg:px-10 2xl:px-0">
        {/* Phones and tablets: 2 per row. Laptops: 4 equal columns. Wide screens (like Figma):
            each card as wide as its name (min 210px), centered in one row. */}
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 xl:flex xl:justify-center">
          {POPULAR_SKILLS.map((skill) => (
            <li key={skill.slug} className="xl:min-h-[164px] xl:min-w-[210px]">
              <CategoryCard skill={skill} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
