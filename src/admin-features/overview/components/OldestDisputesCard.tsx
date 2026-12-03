import { Link } from 'react-router';
import { useDisputes } from '@/admin-features/disputes';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';
import { OLDEST_DISPUTES_PARAMS } from '../constants';
import { OldestDisputeItem } from './OldestDisputeItem';

export function OldestDisputesCard() {
  const disputes = useDisputes(OLDEST_DISPUTES_PARAMS);
  const items = disputes.data?.data ?? [];
  const now = disputes.dataUpdatedAt;

  return (
    <section
      aria-labelledby="oldest-disputes-title"
      aria-busy={disputes.isPending || undefined}
      className="flex min-w-0 flex-col gap-3 rounded-xl border bg-surface px-5.5 py-5"
    >
      <div className="flex items-center justify-between">
        <h2 id="oldest-disputes-title" className="text-[16px] font-bold">
          أقدم النزاعات المفتوحة
        </h2>
        <Link
          to={ROUTES.admin.disputes}
          className="text-[13px] font-semibold text-primary hover:underline"
        >
          الكل
        </Link>
      </div>

      {disputes.isPending ? (
        ['a', 'b', 'c'].map((key) => <Skeleton key={key} className="h-21 rounded-xl" />)
      ) : disputes.isError && !disputes.data ? (
        <ErrorState
          error={disputes.error}
          onRetry={() => void disputes.refetch()}
          isRetrying={disputes.isRefetching}
          className="p-4"
        />
      ) : items.length === 0 ? (
        <EmptyState variant="success" title="لا توجد نزاعات مفتوحة. كل شيء تحت السيطرة." />
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((dispute) => (
            <li key={dispute.id}>
              <OldestDisputeItem dispute={dispute} now={now} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
