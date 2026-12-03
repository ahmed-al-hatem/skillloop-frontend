import { ConfirmDialog } from './ConfirmDialog';

export type DiscardChangesDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDiscard: () => void;
};

/** «تجاهل التغييرات؟»: the confirm shown when a modal with unsaved changes is closed (`useDiscardGuard`). */
export function DiscardChangesDialog({ open, onOpenChange, onDiscard }: DiscardChangesDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      risk="medium"
      iconTone="danger"
      confirmVariant="destructive"
      title="تجاهل التغييرات؟"
      description="لم تحفظ ما عدّلته، وستضيع التغييرات إن أغلقت الآن."
      confirmLabel="تجاهل التغييرات"
      cancelLabel="متابعة التعديل"
      onConfirm={onDiscard}
    />
  );
}
