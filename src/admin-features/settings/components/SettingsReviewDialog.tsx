import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { Ltr } from '@/shared/components/ui/Ltr';
import { cn } from '@/shared/lib/cn';
import type { SettingChange, SettingDisplayValue } from '../lib/settingsForm';

export type SettingsReviewDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  changes: SettingChange[];
  isOnline: boolean;
  onConfirm: () => Promise<unknown>;
};

function Value({ value, className }: { value: SettingDisplayValue; className?: string }) {
  if ('word' in value) return <span className={className}>{value.word}</span>;
  return (
    <span className={className}>
      <Ltr>{value.number}</Ltr>
      {value.unit && ` ${value.unit}`}
    </span>
  );
}

/**
 * Medium-friction review before saving settings (plan §1.2): every changed key with its old
 * and new value. The dialog's description is a `<p>`, so the list is built from spans.
 */
export function SettingsReviewDialog({
  open,
  onOpenChange,
  changes,
  isOnline,
  onConfirm,
}: SettingsReviewDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      risk="medium"
      title="مراجعة التغييرات قبل الحفظ"
      description={
        <span className="mt-1 block overflow-hidden rounded-xl border">
          {changes.map((change, i) => (
            <span
              key={change.name}
              className={cn(
                'flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3.5 py-3',
                i > 0 && 'border-t',
              )}
            >
              <span className="text-sm text-foreground">{change.label}</span>
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Value value={change.before} className="text-muted-foreground line-through" />
                <span aria-label="إلى" className="text-muted-foreground">
                  ←
                </span>
                <Value value={change.after} className="text-primary" />
              </span>
            </span>
          ))}
        </span>
      }
      effect="يُطبق على الإجراءات الجديدة فقط. الحجوزات والنزاعات الجارية تبقى على القيم السابقة."
      cancelLabel="رجوع"
      confirmLabel="تأكيد الحفظ"
      pendingLabel="جارٍ الحفظ…"
      disabledReason={isOnline ? undefined : 'لا يمكن الحفظ دون اتصال بالإنترنت.'}
      onConfirm={onConfirm}
    />
  );
}
