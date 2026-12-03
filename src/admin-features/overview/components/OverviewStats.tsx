import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';
import { formatNumber, formatPercent } from '@/shared/lib/format';
import type { AdminDashboard } from '../schemas/dashboard.schema';
import { KpiCard, type KpiCardProps } from './KpiCard';

const gridClass = 'grid grid-cols-[repeat(auto-fit,minmax(min(100%,18.75rem),1fr))] gap-4';

const count = (value: number) => formatNumber(Math.round(value));
const percent = (value: number) => formatPercent(value, { maximumFractionDigits: 0 });
const ratio = (value: number) => formatNumber(Math.round(value * 10) / 10);

type Stat = KpiCardProps & { id: string };

/** Every number comes from the backend as is. 🟡 fields (not in the contract yet) show only when sent. */
function buildStats(data: AdminDashboard): Stat[] {
  const { alerts, trends = {} } = data;
  const stats: (Stat | false)[] = [
    {
      id: 'active',
      label: 'الأعضاء النشطون (30 يوم)',
      value: data.activeMembers30d,
      format: count,
      sub: 'آخر 30 يوماً',
      trend: trends.activeMembers30d,
      to: ROUTES.admin.members,
    },
    data.completionRate !== undefined && {
      id: 'completion',
      label: 'نسبة الإتمام',
      value: data.completionRate,
      format: percent,
      sub: alerts?.lowCompletion ? 'تحت الحد الأدنى 70%' : 'الحد الأدنى 70%',
      trend: trends.completionRate,
      to: ROUTES.admin.bookings,
    },
    data.newBookings7d !== undefined && {
      id: 'new',
      label: 'الحجوزات الجديدة',
      value: data.newBookings7d,
      format: count,
      sub: 'آخر 7 أيام',
      trend: trends.newBookings7d,
      to: ROUTES.admin.bookings,
    },
    {
      id: 'circulation',
      label: 'النقاط المتداولة',
      value: data.pointsInCirculation,
      format: count,
      points: true,
      sub: data.pointsHeldTotal !== undefined && (
        <>
          منها <bdi dir="ltr">{formatNumber(data.pointsHeldTotal)}</bdi> محجوزة
          {data.pointsHeldRatio !== undefined && <> ({percent(data.pointsHeldRatio)})</>}
        </>
      ),
      trend: trends.pointsInCirculation,
      to: ROUTES.admin.bookings,
    },
    {
      id: 'per-member',
      label: 'نقاط لكل عضو نشط',
      value: data.pointsPerActiveMember,
      format: ratio,
      points: true,
      sub: data.inflationNote ?? (alerts?.inflation ? 'أعلى من حد التضخم' : 'مؤشر التضخم'),
      trend: trends.pointsPerActiveMember,
      to: ROUTES.admin.members,
    },
    {
      id: 'disputes',
      label: 'النزاعات المفتوحة',
      value: data.openDisputes,
      format: count,
      sub: data.openDisputesOver48h !== undefined && (
        <>
          <bdi dir="ltr">{formatNumber(data.openDisputesOver48h)}</bdi> تجاوزت 48 ساعة
        </>
      ),
      trend: trends.openDisputes,
      to: ROUTES.admin.disputes,
    },
  ];
  return stats.filter((stat): stat is Stat => stat !== false);
}

export type OverviewStatsProps = {
  data: AdminDashboard | undefined;
  isLoading: boolean;
};

/** The metric tiles. Each one links to the list behind the number. */
export function OverviewStats({ data, isLoading }: OverviewStatsProps) {
  if (isLoading || !data) {
    return (
      <div aria-busy="true" aria-label="جارٍ تحميل المؤشرات" className={gridClass}>
        {['a', 'b', 'c', 'd', 'e', 'f'].map((key) => (
          <div key={key} className="flex h-45 flex-col gap-3 rounded-xl border bg-surface p-5">
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-7 w-2/5" />
            <Skeleton className="h-2.5 w-1/3" />
            <Skeleton className="mt-auto h-11.5" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      <section aria-label="المؤشرات" className={gridClass}>
        {buildStats(data).map(({ id, ...stat }) => (
          <KpiCard key={id} {...stat} />
        ))}
      </section>
      <p className="text-[12px] text-subtle-foreground">
        نسب التغيّر والرسوم الصغيرة تعتمد على مقارنة بالفترة السابقة، وهي مرحلة P2. في v1 تظهر القيمة
        وحدها.
      </p>
    </div>
  );
}
