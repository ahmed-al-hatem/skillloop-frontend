import { useState } from 'react';
import { ROUTES } from '@/shared/constants/routes';
import { FAQS } from '../content/home.content';
import { FaqItem } from './FaqItem';
import { SectionHeading } from './SectionHeading';

/**
 * Single-open accordion. One number in state says which question is open:
 * `0` = the first one (open on load), `null` = all closed.
 */
export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  // Clicking the open question closes it; clicking another one opens it (and closes the old one).
  const toggle = (index: number) => setOpenIndex((current) => (current === index ? null : index));

  return (
    <section
      id={ROUTES.homeSections.faq}
      aria-labelledby="faq-title"
      className="scroll-mt-28 px-4 pt-[72px] pb-8 sm:px-6"
    >
      <SectionHeading
        id="faq-title"
        title="كل ما تحتاج معرفته قبل بدء التبادل"
        subtitle="إجابات واضحة حول آلية عمل «بنك النقاط»، ضمان جودة الخدمات، وكيفية توثيق اتفاقياتك بأمان."
      />
      <div className="mx-auto mt-4 flex max-w-[780px] flex-col gap-4">
        {FAQS.map((faq, index) => (
          <FaqItem
            key={faq.question}
            faq={faq}
            isOpen={openIndex === index}
            onToggle={() => toggle(index)}
          />
        ))}
      </div>
    </section>
  );
}
