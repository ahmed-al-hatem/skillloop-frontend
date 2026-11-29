import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { cn } from '@/shared/lib/cn';

export type PointsPreviewProps = {
  /** Available balance as the backend sent it. */
  before: number;
  /** The typed amount; not a whole number yet → no "after" shown. */
  amount: number | undefined;
};

/**
 * Before → after of the available balance. A display-only preview: the backend computes the
 * real balance (it may refuse with 422), and the toast shows the one it returns.
 */
export function PointsPreview({ before, amount }: PointsPreviewProps) {
  const valid = amount !== undefined && Number.isInteger(amount) && amount !== 0;
  const after = valid ? before + amount : null;

  return (
    <div className="flex flex-col gap-1.5">
      <div
        aria-live="polite"
        className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-background p-3.5"
      >
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">الرصيد المتاح قبل</span>
          <PointsAmount value={before} size="md" className="text-lg font-bold" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">بعد</span>
          {after === null ? (
            <span className="text-lg font-bold text-muted-foreground">—</span>
          ) : (
            <PointsAmount
              value={after}
              size="md"
              className={cn(
                'text-lg font-bold',
                after < 0 ? 'text-danger' : amount && amount > 0 ? 'text-success' : '',
              )}
            />
          )}
        </div>
      </div>
      <p
        className={cn(
          'text-xs',
          after !== null && after < 0 ? 'text-danger' : 'text-muted-foreground',
        )}
      >
        {after !== null && after < 0
          ? 'الخصم أكبر من الرصيد المتاح، وسيرفضه الخادم غالباً.'
          : 'معاينة للعرض فقط؛ الرصيد الفعلي يحسبه الخادم.'}
      </p>
    </div>
  );
}
