export type LegalPageProps = {
  title: string;
  intro: string;
  sections: { heading: string; body?: string; points?: string[] }[];
};

/** A footer text page (help and policies): a title, an intro, then headed sections. */
export function LegalPage({ title, intro, sections }: LegalPageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 text-start sm:px-6">
      <title>{`${title} · SkillLoop`}</title>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-4 leading-8 text-muted-foreground">{intro}</p>
      <div className="mt-8 space-y-7">
        {sections.map(({ heading, body, points }) => (
          <section key={heading}>
            <h2 className="text-xl font-semibold">{heading}</h2>
            {body && <p className="mt-2 leading-8 text-muted-foreground">{body}</p>}
            {points && (
              <ul className="mt-2 list-disc space-y-1 ps-5 leading-8 text-muted-foreground marker:text-primary">
                {points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
