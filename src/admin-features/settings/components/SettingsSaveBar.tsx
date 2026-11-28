import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/lib/cn';

export type SettingsSaveBarProps = {
  dirtyCount: number;
  errorCount: number;
  isOnline: boolean;
  isSaving: boolean;
  onDiscard: () => void;
};

function statusText({ dirtyCount, errorCount, isOnline }: SettingsSaveBarProps) {
  if (!isOnline && dirtyCount > 0) return 'لا يمكن الحفظ دون اتصال';
  if (errorCount === 1) return 'صحّح الحقل المظلل قبل الحفظ';
  if (errorCount > 1) return `صحّح ${errorCount} حقول قبل الحفظ`;
  if (dirtyCount === 0) return 'لا توجد تغييرات غير محفوظة';
  if (dirtyCount === 1) return 'تغيير واحد غير محفوظ';
  return `${dirtyCount} تغييرات غير محفوظة`;
}

/** Sticky footer of the settings form: unsaved-changes count, discard and save (submit). */
export function SettingsSaveBar(props: SettingsSaveBarProps) {
  const { dirtyCount, errorCount, isOnline, isSaving, onDiscard } = props;
  const isClean = dirtyCount === 0;
  const tone =
    !isOnline && !isClean
      ? 'text-warning'
      : errorCount > 0
        ? 'text-danger'
        : isClean
          ? 'text-muted-foreground'
          : 'text-primary';

  return (
    <div className="sticky bottom-0 z-10 -mx-4 border-t bg-background/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className={cn('flex items-center gap-2 text-sm font-medium', tone)}>
          <span
            aria-hidden="true"
            className={cn(
              'size-2 rounded-full bg-current',
              !isClean && errorCount === 0 && isOnline && 'animate-pulse',
            )}
          />
          {statusText(props)}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onDiscard} disabled={isClean || isSaving}>
            تجاهل التغييرات
          </Button>
          <Button type="submit" disabled={isClean || !isOnline} isLoading={isSaving}>
            {isSaving ? 'جارٍ الحفظ…' : 'حفظ التغييرات'}
          </Button>
        </div>
      </div>
    </div>
  );
}
