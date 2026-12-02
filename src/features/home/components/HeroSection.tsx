import { HeroIllustration } from './HeroIllustration';
import { HeroSearchForm } from './HeroSearchForm';

export function HeroSection() {
  return (
    <section aria-labelledby="hero-title" className="overflow-hidden">
      {/* Like in Figma, the text column (673px) slightly overlaps the artwork on wide screens. */}
      <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 pt-8 pb-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-0 lg:ps-[123px] lg:pe-2.5 lg:pt-6 lg:pb-16 xl:grid-cols-[673px_minmax(0,1fr)]">
        <div className="relative z-10 flex flex-col items-start gap-4 lg:py-12">
          <h1
            id="hero-title"
            className="max-w-[673px] text-4xl leading-tight font-bold text-foreground sm:text-5xl xl:text-[64px] xl:leading-[75px]"
          >
            مساحة رقمية بتجمع المهارات والخبرات لتجربة تعلّم متبادلة
          </h1>
          <p className="max-w-[733px] text-lg text-foreground md:text-xl md:leading-[22px] xl:w-[733px] xl:max-w-none">
            تعلّم وعلّم وتبادل الساعات مع الآخرين عن طريق رصيد نقاطك.
          </p>
          <div className="mt-4 w-full lg:mt-8">
            <HeroSearchForm />
          </div>
        </div>
        <div className="mx-auto w-full max-w-[560px] lg:max-w-[696px] xl:-ms-[62px] xl:w-[calc(100%+62px)]">
          <HeroIllustration />
        </div>
      </div>
    </section>
  );
}
