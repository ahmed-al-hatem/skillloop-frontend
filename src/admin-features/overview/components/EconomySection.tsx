import type { ReactNode } from 'react';
import pointsIconUrl from '@/shared/assets/brand/points.svg';

const empty = <bdi className="font-latin font-bold">—</bdi>;
const bigEmpty = (
  <bdi className="font-latin text-[30px] leading-[1.15] font-bold text-faint-foreground">—</bdi>
);

type PlaceholderCardProps = { title: string; note: string; children: ReactNode };

function PlaceholderCard({ title, note, children }: PlaceholderCardProps) {
  return (
    <div className="flex min-h-37.5 flex-col gap-2 rounded-xl border-[1.5px] border-dashed border-placeholder-border bg-placeholder px-5 py-4.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[14px] font-semibold">{title}</h3>
        <span className="rounded-md border border-placeholder-border px-1.5 font-latin text-[10px] leading-4.5 font-semibold text-soft-foreground">
          P2
        </span>
      </div>
      {children}
      <p className="text-[12px] leading-[1.7] text-muted-foreground">{note}</p>
    </div>
  );
}

/** "الاقتصاد والمدفوعات": P2 in the design, so each card only holds the number's place. */
export function EconomySection() {
  return (
    <section aria-labelledby="economy-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="economy-title" className="text-[17px] font-bold">
          الاقتصاد والمدفوعات
        </h2>
        <p className="text-[12px] text-muted-foreground">
          كل رقم هنا مرتبط بفترة زمنية، ومكانه محجوز حتى يضيف الباك إند هذه القيم.
        </p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15.625rem),1fr))] gap-4">
        <PlaceholderCard title="الإيرادات" note="المدفوع ناقص المسترد في الفترة">
          <span className="inline-flex items-baseline gap-1.5">
            {bigEmpty}
            <span className="font-latin text-lg font-semibold text-faint-foreground">$</span>
          </span>
        </PlaceholderCard>
        <PlaceholderCard title="عدد المشتريات" note="عمليات مدفوعة في الفترة">
          {bigEmpty}
        </PlaceholderCard>
        <PlaceholderCard
          title="النقاط المباعة مقابل المكتسبة"
          note="هل يدخل الاقتصاد بالشراء أكثر من العمل؟"
        >
          <div aria-hidden="true" className="flex h-2.5 overflow-hidden rounded-full bg-muted">
            <span className="w-1/2 bg-primary/35" />
            <span className="w-1/2 bg-secondary/30" />
          </div>
          <div className="flex gap-3.5 text-[12px] text-soft-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2 rounded-xs bg-primary" />
              مباعة {empty}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2 rounded-xs bg-secondary" />
              مكتسبة من الخدمات {empty}
            </span>
          </div>
        </PlaceholderCard>
        <PlaceholderCard title="النقاط المصروفة كمكافآت" note="ترحيب + توثيق + أول مهارة في الفترة">
          <span className="inline-flex items-center gap-2">
            {bigEmpty}
            <img src={pointsIconUrl} alt="نقطة" className="size-5.5 opacity-50" />
          </span>
          <div className="flex flex-wrap gap-1.5 text-[12px] text-soft-foreground">
            {['ترحيب', 'توثيق', 'أول مهارة'].map((label) => (
              <span key={label} className="rounded-md border border-input px-2 py-px">
                {label} {empty}
              </span>
            ))}
          </div>
        </PlaceholderCard>
      </div>
    </section>
  );
}
