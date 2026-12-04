const STEPS = [
  'تشرح المشكلة وترفق ما يدعمها.',
  'يرد مقدّم الخدمة مرة واحدة.',
  'يقرر فريق المنصة، والنقاط محجوزة حتى ذلك.',
];

/** The three steps of a dispute, shown before the receiver opens one. */
export function DisputeHowItWorks() {
  return (
    <ol
      aria-label="كيف يسير النزاع"
      className="grid gap-2 rounded-xl bg-results-band p-3 sm:grid-cols-3"
    >
      {STEPS.map((step, i) => (
        <li key={step} className="flex items-start gap-2 text-xs/5 text-foreground/85">
          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-card font-latin text-[11px] font-bold text-primary ring-1 ring-border">
            {i + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  );
}
