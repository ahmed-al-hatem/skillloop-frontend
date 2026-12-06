import { useEffect, useState } from 'react';
import { useRouteError } from 'react-router';
import { ErrorState } from '@/shared/components/ErrorState';
import { Spinner } from '@/shared/components/ui/Spinner';
import {
  canReloadForStaleChunk,
  isStaleChunkError,
  reloadForStaleChunk,
} from '@/shared/lib/stale-chunk';

/** Replaces React Router's default error screen; reloads once when a release made a page file go missing. */
export function RouteErrorPage() {
  const error = useRouteError();
  const isStale = isStaleChunkError(error);
  // Decided once, so the reload below doesn't flip it while the page unloads.
  const [willReload] = useState(() => isStale && canReloadForStaleChunk());

  useEffect(() => {
    if (willReload) reloadForStaleChunk();
    else console.error('Route error', error);
  }, [error, willReload]);

  if (willReload) {
    return (
      <div className="grid min-h-dvh place-items-center py-12">
        <Spinner label="جارٍ تحميل النسخة الجديدة" />
      </div>
    );
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-page-wash bg-size-[100%_560px] bg-no-repeat">
      <title>حدث خطأ · SkillLoop</title>
      <ErrorState
        title={isStale ? 'صدرت نسخة جديدة من الموقع' : 'حدث خطأ غير متوقع'}
        message="حدّث الصفحة للمتابعة."
        onRetry={() => window.location.reload()}
      />
    </div>
  );
}
