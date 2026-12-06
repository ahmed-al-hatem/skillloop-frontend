import { ROUTES } from '@/shared/constants/routes';
import decorEndUrl from '../assets/how-decor-end.svg';
import decorStartUrl from '../assets/how-decor-start.svg';
import stepArrowUrl from '../assets/step-arrow.svg';
import { HOW_IT_WORKS_STEPS } from '../content/home.content';
import { SectionHeading } from './SectionHeading';

export function HowItWorksSection() {
  return (
    <section
      id={ROUTES.homeSections.howItWorks}
      aria-labelledby="how-it-works-title"
      className="relative scroll-mt-28 bg-band px-4 py-8 sm:px-6"
    >
      {/* Decorative arrows; physical positions from Figma, desktop only. */}
      <div
        dir="ltr"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden xl:block"
      >
        <div className="absolute start-[-140px] top-[72px] flex h-[148px] w-[212px] items-center justify-center 2xl:start-[-83px]">
          <img
            src={decorStartUrl}
            width={193}
            height={95}
            alt=""
            className="h-[95px] w-[193px] max-w-none rotate-[17.28deg]"
          />
        </div>
        <div className="absolute end-[-160px] top-[238px] z-10 flex h-[155px] w-[222px] items-center justify-center 2xl:end-[-47px]">
          <img
            src={decorEndUrl}
            width={201}
            height={99}
            alt=""
            className="h-[99px] w-[201px] max-w-none rotate-[-162.41deg]"
          />
        </div>
      </div>

      <SectionHeading id="how-it-works-title" title="كيف تعمل SKILL LOOP؟" />

      {/* 4 steps with a 64px gap on desktop; the arrows sit over the gaps, so they take no width. */}
      <ol className="mx-auto mt-8 grid max-w-[1140px] grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-16">
        {HOW_IT_WORKS_STEPS.map((step, index) => (
          <li
            key={step.title}
            className="relative flex flex-col items-center gap-4 rounded-[21px] p-[11px] text-center"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className="absolute -start-[63px] top-[40px] hidden size-[62px] items-center justify-center rounded-full bg-surface/10 lg:flex"
              >
                <img
                  src={stepArrowUrl}
                  width={35}
                  height={35}
                  alt=""
                  className="size-[35px] rtl:rotate-180"
                />
              </span>
            )}
            <img
              src={step.iconUrl}
              width={100}
              height={100}
              alt=""
              aria-hidden="true"
              className="size-[100px] lg:size-[120px]"
            />
            <span className="max-w-[160px] text-base leading-6 font-bold text-foreground lg:max-w-none">
              {step.title}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
