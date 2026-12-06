import { BENEFITS } from '../content/home.content';
import { SectionHeading } from './SectionHeading';

export function WhySection() {
  return (
    <section aria-labelledby="why-title" className="px-4 py-8 sm:px-6">
      <SectionHeading
        id="why-title"
        title="لماذا تختار SKILL LOOP؟"
        subtitle="تبادل حقيقي للمهارات والخبرات بوقتك وجهدك — بدون أي تكلفة مالية"
      />
      <ul className="mx-auto mt-4 grid max-w-[1192px] gap-x-4 gap-y-8 md:grid-cols-2 md:gap-y-4">
        {BENEFITS.map((benefit) => (
          <li key={benefit.title} className="flex flex-col items-center gap-3 text-center">
            <img
              src={benefit.iconUrl}
              width={128}
              height={121}
              alt=""
              aria-hidden="true"
              className="h-[60.5px] w-16"
            />
            <div className="flex flex-col gap-2 leading-6 text-foreground">
              <h3 className="text-base font-bold md:text-lg">{benefit.title}</h3>
              <p>{benefit.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
