import { Link, Outlet, useLocation } from 'react-router';
import { IdFilter } from '@/admin-features/core';
import { formatPrice } from '@/features/wallet';
import { ClearFiltersButton } from '@/shared/components/ClearFiltersButton';
import { DataTable, type DataTableColumn } from '@/shared/components/DataTable';
import { ErrorState } from '@/shared/components/ErrorState';
import { FilterBar } from '@/shared/components/FilterBar';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { Pagination } from '@/shared/components/ui/Pagination';
import { Select } from '@/shared/components/ui/Select';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { ROUTES } from '@/shared/constants/routes';
import { useListParams } from '@/shared/hooks/useListParams';
import { formatDate } from '@/shared/lib/format';
import { useAdminPayments } from '../api/payments.queries';
import {
  AdminPaymentStatusSchema,
  PaymentParamsSchema,
  paymentLabels,
  type AdminPayment,
} from '../payment.schema';

const ALL = 'ALL';
const options = [
  { value: ALL, label: 'كل الحالات' },
  ...AdminPaymentStatusSchema.options.map((value) => ({ value, label: paymentLabels[value] })),
] as const;

export function PaymentsPage() {
  const { search } = useLocation();
  const { params, setParams, setPage, reset } = useListParams(PaymentParamsSchema);
  const invalidRange = Boolean(params.from && params.to && params.from > params.to);
  const query = useAdminPayments(params, !invalidRange);
  const columns: DataTableColumn<AdminPayment>[] = [
    {
      id: 'member',
      header: 'العضو',
      cell: (row) => (
        <Link
          className="font-semibold text-primary hover:underline"
          to={{ pathname: ROUTES.admin.payment(row.id), search }}
        >
          <bdi>{row.user.fullName}</bdi>
        </Link>
      ),
    },
    { id: 'package', header: 'الباقة', cell: (row) => row.package.nameAr },
    {
      id: 'amount',
      header: 'المبلغ',
      cell: (row) => (
        <bdi>
          {formatPrice(row.priceCents, row.currency)} {row.currency}
        </bdi>
      ),
    },
    {
      id: 'status',
      header: 'الحالة',
      cell: (row) => <StatusBadge>{paymentLabels[row.status]}</StatusBadge>,
    },
    { id: 'date', header: 'تاريخ الإنشاء', cell: (row) => formatDate(row.createdAt) },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 md:p-8">
      <h1 className="text-[22px] font-bold">المشتريات</h1>
      <FilterBar label="فلترة المشتريات">
        <Select
          label="الحالة"
          hideLabel
          options={options}
          value={params.status ?? ALL}
          onChange={(status) => setParams({ status: status === ALL ? undefined : status })}
          className="sm:w-48"
        />
        <IdFilter
          key={params.userId ?? ''}
          label="معرّف العضو"
          value={params.userId}
          onApply={(userId) => setParams({ userId })}
        />
        <div className="flex items-center gap-2">
          <Label htmlFor="payment-date-from">من</Label>
          <Input
            id="payment-date-from"
            type="date"
            dir="ltr"
            value={params.from ?? ''}
            onChange={(event) => setParams({ from: event.target.value || undefined })}
          />
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="payment-date-to">إلى</Label>
          <Input
            id="payment-date-to"
            type="date"
            dir="ltr"
            value={params.to ?? ''}
            onChange={(event) => setParams({ to: event.target.value || undefined })}
          />
        </div>
        <ClearFiltersButton schema={PaymentParamsSchema} params={params} onClear={reset} />
      </FilterBar>
      {invalidRange ? (
        <p role="alert" className="text-danger">
          تاريخ البداية يجب أن يسبق تاريخ النهاية أو يساويه.
        </p>
      ) : query.isError || query.fetchStatus === 'paused' ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <DataTable
          label="قائمة المشتريات"
          columns={columns}
          data={query.data?.data}
          getRowId={(row) => row.id}
          isLoading={query.isPending}
          emptyTitle="لا توجد مشتريات مطابقة"
          footer={query.data && <Pagination meta={query.data.meta} onPageChange={setPage} />}
        />
      )}
      <Outlet />
    </div>
  );
}
