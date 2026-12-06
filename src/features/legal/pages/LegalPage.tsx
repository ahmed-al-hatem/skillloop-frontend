import { Link } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';

export type LegalPageProps = {
  title: string;
  intro: string;
  sections: { heading: string; body: string }[];
};

/** Draft policy copy for review before it is treated as an approved legal policy. */
export function LegalPage({ title, intro, sections }: LegalPageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 text-start sm:px-6">
      <title>{`${title} · SkillLoop`}</title>
      <p className="mb-4 rounded-lg border border-border bg-muted px-4 py-3 text-sm text-muted-foreground">
        مسودة أولية — تُراجع وتُعتمد قبل استخدامها كسياسة رسمية.
      </p>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-4 leading-8 text-muted-foreground">{intro}</p>
      <div className="mt-8 space-y-7">
        {sections.map(({ heading, body }) => (
          <section key={heading}>
            <h2 className="text-xl font-semibold">{heading}</h2>
            <p className="mt-2 leading-8 text-muted-foreground">{body}</p>
          </section>
        ))}
      </div>
      <nav aria-label="سياسات ذات صلة" className="mt-10 flex flex-wrap gap-4 text-sm text-primary">
        <Link to={ROUTES.terms}>الشروط والأحكام</Link>
        <Link to={ROUTES.privacy}>سياسة الخصوصية</Link>
        <Link to={ROUTES.cancellationPolicy}>الإلغاء والاسترداد</Link>
        <Link to={ROUTES.help}>مركز المساعدة</Link>
      </nav>
    </main>
  );
}
