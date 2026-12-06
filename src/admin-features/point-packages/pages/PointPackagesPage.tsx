import { useState } from 'react';
import { formatPrice } from '@/features/wallet';
import { DataTable, type DataTableColumn } from '@/shared/components/DataTable';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { formatNumber } from '@/shared/lib/format';
import { useAdminPointPackages } from '../api/point-packages.queries';
import { PointPackageEditor } from '../components/PointPackageEditor';
import type { AdminPointPackage } from '../point-package.schema';

export function PointPackagesPage() {
  const query = useAdminPointPackages();
  const [editing, setEditing] = useState<AdminPointPackage | null | undefined>(undefined);
  const columns: DataTableColumn<AdminPointPackage>[] = [
    {
      id: 'package',
      header: 'الباقة',
      cell: (row) => (
        <div className="flex flex-col gap-1">
          <span className="font-semibold">{row.nameAr}</span>
          <bdi className="text-xs text-muted-foreground">{row.code}</bdi>
        </div>
      ),
    },
    { id: 'points', header: 'النقاط', cell: (row) => formatNumber(row.points) },
    {
      id: 'price',
      header: 'السعر',
      cell: (row) => (
        <bdi>
          {formatPrice(row.priceCents, row.currency)} {row.currency}
        </bdi>
      ),
    },
    {
      id: 'status',
      header: 'الحالة',
      cell: (row) => <StatusBadge>{row.isActive ? 'مفعّلة' : 'غير مفعّلة'}</StatusBadge>,
    },
    { id: 'order', header: 'الترتيب', cell: (row) => formatNumber(row.sortOrder) },
    {
      id: 'edit',
      header: 'الإجراء',
      cell: (row) => (
        <Button
          size="sm"
          variant="outline"
          aria-label={`تعديل ${row.nameAr}`}
          onClick={() => setEditing(row)}
        >
          تعديل
        </Button>
      ),
    },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] font-bold">باقات النقاط</h1>
        <Button onClick={() => setEditing(null)}>إضافة باقة</Button>
      </header>
      {query.isError || query.fetchStatus === 'paused' ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <DataTable
          label="باقات النقاط"
          columns={columns}
          data={query.data}
          getRowId={(row) => row.id}
          isLoading={query.isPending}
          emptyTitle="لا توجد باقات نقاط"
        />
      )}
      {editing !== undefined && (
        <PointPackageEditor item={editing} onClose={() => setEditing(undefined)} />
      )}
    </div>
  );
}
