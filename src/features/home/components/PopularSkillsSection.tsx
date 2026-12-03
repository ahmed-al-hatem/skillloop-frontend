import { Link } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { POPULAR_SKILLS } from '../content/home.content';
import { CategoryCard } from './CategoryCard';

/**
 * "المهارات الأكثر طلباً": fixed marketing content (see `POPULAR_SKILLS`), no API call.
 * «عرض الكل» opens the skills page with no filter (every service). It sits at the band's end on
 * wide screens and under the title on phones.
 */
export function PopularSkillsSection() {
  return (
    <section aria-labelledby="popular-skills-title" className="flex flex-col gap-8">
      <div className="bg-band">
        <div className="relative mx-auto flex max-w-[1312px] flex-col items-center gap-2 px-4 py-6 text-center sm:px-6 md:py-8 lg:px-4">
          <h2
            id="popular-skills-title"
            className="text-2xl font-bold tracking-tight text-foreground md:text-4xl md:leading-[50px]"
          >
            المهارات الأكثر طلباً
          </h2>
          <Link
            to={ROUTES.skills}
            aria-describedby="popular-skills-title"
            className="group inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-base font-semibold text-primary transition-colors duration-micro hover:text-primary/80 focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none md:absolute md:inset-y-0 md:end-4 md:my-auto md:h-11 lg:end-4"
          >
            عرض الكل
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="size-5 transition-transform duration-micro group-hover:-translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            >
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
          </Link>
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
