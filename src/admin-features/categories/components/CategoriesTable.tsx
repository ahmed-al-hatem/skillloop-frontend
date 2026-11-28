import { DataTable, type DataTableColumn } from '@/shared/components/DataTable';
import { Button } from '@/shared/components/ui/Button';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Switch } from '@/shared/components/ui/Switch';
import { cn } from '@/shared/lib/cn';
import type { Category } from '../schemas/category.schema';

export type CategoriesTableProps = {
  data: Category[] | undefined;
  isLoading: boolean;
  /** Ids whose active state is being saved: their switch is disabled until the server answers. */
  pendingIds: ReadonlySet<string>;
  /** Mutations are off (offline): every switch is locked with this reason. */
  lockedReason?: string;
  onToggle: (category: Category, isActive: boolean) => void;
  /** Opens the edit drawer. */
  onEdit: (category: Category) => void;
  /** Someone tried to switch off «أخرى». */
  onOtherLockedClick: () => void;
};

// Short on purpose: the tooltip is centred on the switch, near the table's end edge.
const OTHER_LOCKED_REASON = '«أخرى» يبقى مفعّلاً دائماً.';

function CategoryName({ category }: { category: Category }) {
  return (
    <div className={cn('flex items-center gap-3', !category.isActive && 'opacity-60')}>
      {/* `icon` is a name with no icon set yet: show the first letter, as the design does. */}
      <span
        aria-hidden="true"
        className="bg-primary-muted grid size-9 shrink-0 place-items-center rounded-lg font-bold text-primary"
      >
        {category.nameAr.charAt(0)}
      </span>
      <div>
        <div className="font-semibold">{category.nameAr}</div>
        <bdi dir="ltr" className="block font-latin text-xs text-muted-foreground">
          {category.nameEn}
        </bdi>
      </div>
    </div>
  );
}

function buildColumns(
  positions: Map<string, number>,
  showServices: boolean,
  { pendingIds, lockedReason, onToggle, onEdit, onOtherLockedClick }: CategoriesTableProps,
): DataTableColumn<Category>[] {
  return [
    {
      id: 'order',
      header: 'الترتيب',
      width: 'w-16',
      cell: (c) => (
        <bdi dir="ltr" className="font-latin text-muted-foreground tabular-nums">
          {positions.get(c.id)}
        </bdi>
      ),
    },
    { id: 'name', header: 'التصنيف', cell: (c) => <CategoryName category={c} /> },
    {
      id: 'baseRate',
      header: 'ساعة الجلسة',
      cell: (c) => <PointsAmount value={c.baseRate} className="font-semibold" />,
    },
    {
      id: 'basePoints',
      header: 'مهمة بسيطة',
      cell: (c) => <PointsAmount value={c.basePoints} className="font-semibold" />,
    },
    {
      id: 'range',
      header: 'الأدنى – الأعلى',
      cell: (c) => (
        <bdi dir="ltr" className="font-latin whitespace-nowrap text-muted-foreground tabular-nums">
          {c.minPoints} – {c.maxPoints}
        </bdi>
      ),
    },
    // 🟡 `servicesCount` is not in the contract yet: the column shows only when the API sends it.
    ...(showServices
      ? [
          {
            id: 'services',
            header: 'الخدمات',
            cell: (c: Category) => (
              <bdi dir="ltr" className="font-latin tabular-nums">
                {c.servicesCount ?? '—'}
              </bdi>
            ),
          },
        ]
      : []),
    {
      id: 'active',
      header: 'مفعّل',
      width: 'w-28',
      cell: (c) => (
        <Switch
          checked={c.isActive}
          aria-label={`تفعيل «${c.nameAr}»`}
          disabled={pendingIds.has(c.id)}
          locked={c.isOther || Boolean(lockedReason)}
          lockedReason={c.isOther ? OTHER_LOCKED_REASON : lockedReason}
          onLockedClick={c.isOther ? onOtherLockedClick : undefined}
          onCheckedChange={(isActive) => onToggle(c, isActive)}
        />
      ),
    },
    {
      id: 'actions',
      header: 'إجراء',
      headerHidden: true,
      align: 'end',
      width: 'w-28',
      cell: (c) => (
        <Button
          variant="outline"
          size="sm"
          aria-label={`تعديل «${c.nameAr}»`}
          onClick={() => onEdit(c)}
          className="h-9 rounded-[9px] px-3.5 text-[13px] font-semibold"
        >
          تعديل
        </Button>
      ),
    },
  ];
}

/** Categories in `sortOrder`. Loading / empty states come from `DataTable`. */
export function CategoriesTable(props: CategoriesTableProps) {
  const { data, isLoading } = props;
  const positions = new Map(data?.map((c, i) => [c.id, i + 1]));
  const showServices = Boolean(data?.some((c) => c.servicesCount !== undefined));
  return (
    <DataTable
      label="التصنيفات"
      columns={buildColumns(positions, showServices, props)}
      data={data}
      getRowId={(c) => c.id}
      isLoading={isLoading}
      emptyTitle="لا توجد تصنيفات بعد."
      emptyDescription="ستظهر هنا التصنيفات التي تنظّم خدمات المنصة وتسعيرها."
    />
  );
}
