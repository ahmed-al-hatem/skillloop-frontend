import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import type { UnsavedChangesPrompt } from '@/shared/hooks/useUnsavedChangesPrompt';

export type UnsavedSettingsDialogProps = { prompt: UnsavedChangesPrompt; dirtyCount: number };

/** Shown when the admin leaves `/admin/settings` with unsaved changes. */
export function UnsavedSettingsDialog({ prompt, dirtyCount }: UnsavedSettingsDialogProps) {
  return (
    <ConfirmDialog
      open={prompt.isBlocked}
      onOpenChange={(open) => {
        if (!open) prompt.stay();
      }}
      risk="medium"
      title="مغادرة الصفحة دون حفظ؟"
      description={
        dirtyCount === 1
          ? 'لديك تغيير واحد غير محفوظ في الإعدادات. إذا غادرت الآن سيضيع.'
          : `لديك ${dirtyCount} تغييرات غير محفوظة في الإعدادات. إذا غادرت الآن ستضيع.`
      }
      cancelLabel="البقاء في الصفحة"
      confirmVariant="destructive"
      confirmLabel="مغادرة دون حفظ"
      onConfirm={prompt.proceed}
    />
  );
}
