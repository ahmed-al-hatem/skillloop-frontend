import { Link, useLocation } from 'react-router';
import { DataTable, type DataTableColumn } from '@/shared/components/DataTable';
import { ErrorState } from '@/shared/components/ErrorState';
import { FilterBar } from '@/shared/components/FilterBar';
import { Pagination } from '@/shared/components/ui/Pagination';
import { Select } from '@/shared/components/ui/Select';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { ROUTES } from '@/shared/constants/routes';
import { useListParams } from '@/shared/hooks/useListParams';
import { formatDate } from '@/shared/lib/format';
import { useVerificationRequests } from '../api/verification.queries';
import {
  VerificationParamsSchema,
  verificationStatusLabel,
  type AdminVerification,
} from '../verification.schema';

type Status = AdminVerification['status'];
const options = (Object.keys(verificationStatusLabel) as Status[]).map((value) => ({
  value,
  label: verificationStatusLabel[value],
}));

export function VerificationListPage() {
  const { search } = useLocation();
  const { params, setParams, setPage } = useListParams(VerificationParamsSchema);
  const query = useVerificationRequests(params);
  const columns: DataTableColumn<AdminVerification>[] = [
    {
      id: 'member',
      header: 'العضو',
      cell: (row) => (
        <Link
          className="font-semibold text-primary hover:underline"
          to={{ pathname: ROUTES.admin.verificationRequest(row.id), search }}
        >
          <bdi>{row.user.fullName}</bdi>
        </Link>
      ),
    },
    {
      id: 'status',
      header: 'الحالة',
      cell: (row) => <StatusBadge>{verificationStatusLabel[row.status]}</StatusBadge>,
    },
    { id: 'date', header: 'تاريخ الطلب', cell: (row) => formatDate(row.createdAt) },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 md:p-8">
      <h1 className="text-[22px] font-bold">طلبات التوثيق</h1>
      <FilterBar label="فلترة طلبات التوثيق">
        <Select
          label="الحالة"
          hideLabel
          options={options}
          value={params.status}
          onChange={(status) => setParams({ status })}
          className="sm:w-48"
        />
      </FilterBar>
      {query.isError && !query.data ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <DataTable
          label="طلبات التوثيق"
          columns={columns}
          data={query.data?.data}
          getRowId={(row) => row.id}
          isLoading={query.isPending && query.fetchStatus !== 'paused'}
          emptyTitle="لا توجد طلبات بهذه الحالة"
          footer={query.data && <Pagination meta={query.data.meta} onPageChange={setPage} />}
        />
      )}
    </div>
  );
}
