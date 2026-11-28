import { useMemo } from 'react';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useSettings } from '../api/settings.queries';
import { SettingsForm } from '../components/SettingsForm';
import { visibleFields } from '../lib/settingsForm';

/** `/admin/settings`: platform settings (SRS §18). The danger zone waits for revoke-all (🆕). */
export function SettingsPage() {
  const settings = useSettings();
  const isOnline = useOnlineStatus();
  const { data } = settings;
  const fields = useMemo(() => (data ? visibleFields(data) : []), [data]);
  // Offline before the first load: the query is paused, so say why instead of a skeleton.
  const isPausedEmpty = settings.isPending && settings.fetchStatus === 'paused';

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 p-4 pb-0 md:p-8 md:pb-0">
      <header>
        <h1 className="text-[22px] font-bold">الإعدادات</h1>
        <p className="mt-1 text-[13px] text-muted-foreground">
          قيم المنصة التي يملكها الخادم: النقاط والمؤقتات والحدود.
        </p>
      </header>

      {(settings.isError && !data) || isPausedEmpty ? (
        <ErrorState
          error={settings.error}
          message={
            isPausedEmpty ? 'لا يوجد اتصال بالإنترنت. ستظهر الإعدادات عند عودة الاتصال.' : undefined
          }
          onRetry={isOnline ? () => void settings.refetch() : undefined}
          isRetrying={settings.isRefetching}
          className="rounded-xl border bg-surface"
        />
      ) : !data ? (
        <div aria-busy="true" aria-label="جارٍ تحميل الإعدادات" className="flex flex-col gap-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col gap-4 rounded-xl border bg-surface p-5">
              <Skeleton className="h-5 w-40" />
              <div className="grid gap-4 sm:grid-cols-2">
                {[0, 1, 2, 3].map((j) => (
                  <Skeleton key={j} className="h-16" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : fields.length === 0 ? (
        <EmptyState
          title="لا توجد إعدادات قابلة للتعديل"
          description="لم يُرجع الخادم أي إعداد تعرفه هذه الصفحة."
          className="rounded-xl border bg-surface"
        />
      ) : (
        <SettingsForm settings={data} fields={fields} />
      )}
    </div>
  );
}
