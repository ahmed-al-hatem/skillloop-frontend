import { Link } from 'react-router';
import { useCurrentUser } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';
import { SectionHeading } from './SectionHeading';

/** Final call to action: visitors register; logged-in members go straight to adding a service. */
export function CtaSection() {
  const { data: user } = useCurrentUser();

  return (
    // The band runs on under the footer (pb = 32px + the 67px the home page pulls the footer up),
    // so the footer's rounded corners sit on lavender instead of a white strip.
    <section aria-labelledby="cta-title" className="bg-band px-4 pt-8 pb-[99px] sm:px-6">
      <SectionHeading
        id="cta-title"
        title="جاهز تتعلّم مهارة جديدة؟"
        subtitle="سجّل مهارتك الأولى واحصل على نقاط مجاناً"
        className="py-4"
      />
      <div className="mt-4 flex justify-center">
        <Link
          to={user ? ROUTES.myServices : ROUTES.register}
          className="inline-flex h-12 w-full max-w-[372px] items-center justify-center rounded-xl bg-primary px-4 text-base font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          ابدأ الآن
        </Link>
      </div>
    </section>
  );
}
