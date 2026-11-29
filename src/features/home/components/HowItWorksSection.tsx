import { Fragment } from 'react';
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
        <div className="absolute start-[-83px] top-[72px] flex h-[148px] w-[212px] items-center justify-center">
          <img
            src={decorStartUrl}
            alt=""
            className="h-[95px] w-[193px] max-w-none rotate-[17.28deg]"
          />
        </div>
        <div className="absolute end-[-47px] top-[238px] z-10 flex h-[155px] w-[222px] items-center justify-center">
          <img
            src={decorEndUrl}
            alt=""
            className="h-[99px] w-[201px] max-w-none rotate-[-162.41deg]"
          />
        </div>
      </div>

      <SectionHeading id="how-it-works-title" title="كيف تعمل SKILL LOOP؟" />

      <ol className="mx-auto mt-4 grid max-w-[966px] grid-cols-2 gap-6 lg:flex lg:items-start lg:gap-4">
        {HOW_IT_WORKS_STEPS.map((step, index) => (
          <Fragment key={step.title}>
            {index > 0 && (
              <li
                aria-hidden="true"
                className="mt-10 hidden size-[62px] shrink-0 items-center justify-center rounded-full bg-surface/10 lg:flex"
              >
                <img src={stepArrowUrl} alt="" className="size-[35px] rtl:rotate-180" />
              </li>
            )}
            <li className="flex flex-1 flex-col items-center gap-4 rounded-[21px] p-[11px] text-center">
              <img src={step.iconUrl} alt="" aria-hidden="true" className="h-[100px] w-auto" />
              <span className="max-w-[160px] text-lg leading-6 font-bold text-foreground">
                {step.title}
              </span>
            </li>
          </Fragment>
        ))}
      </ol>
    </section>
  );
}
