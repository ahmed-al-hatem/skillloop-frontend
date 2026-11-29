import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Pagination } from '@/shared/components/ui/Pagination';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { useListParams } from '@/shared/hooks/useListParams';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useSuggestions } from '../api/suggestions.queries';
import { SuggestionCard } from '../components/SuggestionCard';
import { SuggestionListParamsSchema } from '../schemas/suggestion.schema';

const SKELETON_CARDS = 4;

/** `/admin/category-suggestions`: pending suggestions from members who picked «أخرى». */
export function CategorySuggestionsPage() {
  const { params, setPage } = useListParams(SuggestionListParamsSchema);
  const suggestions = useSuggestions(params);
  const isOnline = useOnlineStatus();
  const { data } = suggestions;
  // Offline before the first load: the query is paused, so say why instead of a skeleton.
  const isPausedEmpty = suggestions.isPending && suggestions.fetchStatus === 'paused';

  let content;
  if ((suggestions.isError && !data) || isPausedEmpty) {
    content = (
      <ErrorState
        error={suggestions.error}
        message={
          isPausedEmpty ? 'لا يوجد اتصال بالإنترنت. ستظهر الاقتراحات عند عودة الاتصال.' : undefined
        }
        onRetry={isOnline ? () => void suggestions.refetch() : undefined}
        isRetrying={suggestions.isRefetching}
        className="rounded-xl border bg-surface"
      />
    );
  } else if (!data) {
    content = (
      <div aria-busy="true" aria-label="جارٍ تحميل الاقتراحات" className="flex flex-col gap-3">
        {Array.from({ length: SKELETON_CARDS }, (_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-xl border bg-surface p-5">
            <Skeleton className="size-14 rounded-lg" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-3 w-1/4" />
            </div>
          </div>
        ))}
      </div>
    );
  } else if (data.data.length === 0) {
    content = (
      <EmptyState
        variant="success"
        title="لا توجد اقتراحات بانتظار قرار"
        description="ستظهر هنا الاقتراحات الجديدة عندما يختار الأعضاء «أخرى»."
        className="rounded-xl border bg-surface"
      />
    );
  } else {
    content = (
      <>
        <ul className="flex flex-col gap-3">
          {data.data.map((s) => (
            <li key={s.id}>
              <SuggestionCard suggestion={s} disabled={!isOnline} />
            </li>
          ))}
        </ul>
        {data.meta.total > data.meta.pageSize && (
          <Pagination meta={data.meta} onPageChange={setPage} className="self-center" />
        )}
      </>
    );
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 p-4 md:p-8">
      <header>
        <h1 className="text-[22px] font-bold">اقتراحات التصنيفات</h1>
        <p className="mt-1 text-[13px] text-muted-foreground">
          اقتراحات الأعضاء عند اختيار «أخرى»، مرتبة حسب عدد الطلبات. القبول والدمج يحتاجان تأكيداً،
          والرفض فوري.
        </p>
      </header>
      {content}
    </div>
  );
}
