import { useState } from 'react';
import { useAdminCategories } from '@/admin-features/categories';
import { IdFilter } from '@/admin-features/core';
import { ClearFiltersButton } from '@/shared/components/ClearFiltersButton';
import { ErrorState } from '@/shared/components/ErrorState';
import { FilterBar } from '@/shared/components/FilterBar';
import { Button } from '@/shared/components/ui/Button';
import { PageSizeSelect } from '@/shared/components/ui/PageSizeSelect';
import { Pagination } from '@/shared/components/ui/Pagination';
import { RangeText } from '@/shared/components/ui/RangeText';
import { SearchInput } from '@/shared/components/ui/SearchInput';
import { Select, type SelectOption } from '@/shared/components/ui/Select';
import { useListParams } from '@/shared/hooks/useListParams';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useServices } from '../api/services.queries';
import { ArchiveServiceDialog } from '../components/ArchiveServiceDialog';
import { ServicesTable } from '../components/ServicesTable';
import { serviceStatusBadge } from '../constants';
import {
  ServiceListParamsSchema,
  ServiceStatusSchema,
  type Service,
  type ServiceStatus,
} from '../schemas/service.schema';

const ALL = 'ALL';

const STATUS_OPTIONS: SelectOption<ServiceStatus | typeof ALL>[] = [
  { value: ALL, label: 'كل الحالات' },
  ...ServiceStatusSchema.options.map((status) => ({
    value: status,
    label: serviceStatusBadge[status].label,
  })),
];

/**
 * `/admin/services?q=&status=`: every service, newest first. Filters and page live in the URL.
 */
export function ServicesPage() {
  const { params, setParams, setPage, reset } = useListParams(ServiceListParamsSchema);
  const services = useServices(params);
  const categories = useAdminCategories();
  const categoryOptions = [
    { value: ALL, label: 'كل التصنيفات' },
    ...(categories.data ?? []).map(({ id, nameAr }) => ({ value: id, label: nameAr })),
  ];
  const isOnline = useOnlineStatus();
  // The target outlives `open` so the dialog keeps its title while it animates out.
  const [archiveTarget, setArchiveTarget] = useState<Service | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const { data } = services;
  // Offline before the first load: the query is paused, so say why instead of a skeleton.
  const isPausedEmpty = services.isPending && services.fetchStatus === 'paused';
  const isFiltered = Boolean(params.q || params.status || params.categoryId || params.providerId);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold">الخدمات</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            الأرشفة تخفي الخدمة نهائياً من السوق ولا يمكن التراجع عنها.
          </p>
        </div>
        <FilterBar label="فلترة الخدمات" className="flex-1 justify-end">
          <SearchInput
            label="بحث"
            placeholder="عنوان الخدمة أو اسم مقدمها"
            value={params.q}
            onChange={(q) => setParams({ q }, { replace: true })}
            className="sm:max-w-80 sm:flex-[1_1_16rem]"
          />
          <Select
            label="الحالة"
            hideLabel
            options={STATUS_OPTIONS}
            value={params.status ?? ALL}
            onChange={(value) => setParams({ status: value === ALL ? undefined : value })}
            className="sm:w-44"
          />
          {categories.isError && !categories.data ? (
            <Button variant="outline" onClick={() => void categories.refetch()}>
              أعد تحميل التصنيفات
            </Button>
          ) : (
            <Select
              label="التصنيف"
              hideLabel
              options={categoryOptions}
              value={params.categoryId ?? ALL}
              placeholder="التصنيف"
              disabled={!categories.data}
              onChange={(categoryId) =>
                setParams({ categoryId: categoryId === ALL ? undefined : categoryId })
              }
              className="sm:w-44"
            />
          )}
          <IdFilter
            key={params.providerId ?? ''}
            label="معرّف مقدّم الخدمة"
            value={params.providerId}
            onApply={(providerId) => setParams({ providerId })}
          />
          <ClearFiltersButton schema={ServiceListParamsSchema} params={params} onClear={reset} />
        </FilterBar>
      </header>

      {(services.isError && !data) || isPausedEmpty ? (
        <ErrorState
          error={services.error}
          message={
            isPausedEmpty ? 'لا يوجد اتصال بالإنترنت. ستظهر الخدمات عند عودة الاتصال.' : undefined
          }
          onRetry={isOnline ? () => void services.refetch() : undefined}
          isRetrying={services.isRefetching}
          className="rounded-xl border bg-surface"
        />
      ) : (
        <ServicesTable
          data={data?.data}
          isLoading={services.isPending && !isPausedEmpty}
          isFiltered={isFiltered}
          onClearFilters={reset}
          onArchive={(service) => {
            setArchiveTarget(service);
            setArchiveOpen(true);
          }}
          footer={
            data &&
            data.meta.total > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  <PageSizeSelect
                    value={params.pageSize}
                    onChange={(pageSize) => setParams({ pageSize })}
                  />
                  <RangeText meta={data.meta} />
                </div>
                <Pagination meta={data.meta} onPageChange={setPage} />
              </div>
            )
          }
        />
      )}

      <ArchiveServiceDialog
        service={archiveTarget}
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
      />
    </div>
  );
}
