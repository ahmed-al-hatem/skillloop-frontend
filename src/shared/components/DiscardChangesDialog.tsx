import { DangerConfirmDialog } from './DangerConfirmDialog';

export type DiscardChangesDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDiscard: () => void;
};

/**
 * «تجاهل التغييرات؟»: the confirm shown when a modal with unsaved changes is closed
 * (`useDiscardGuard`). Focus starts on «متابعة التعديل» so Enter never discards by accident.
 */
export function DiscardChangesDialog({ open, onOpenChange, onDiscard }: DiscardChangesDialogProps) {
  return (
    <DangerConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="تجاهل التغييرات؟"
      description="لم تحفظ ما عدّلته، وستضيع التغييرات إن أغلقت الآن."
      confirmLabel="تجاهل التغييرات"
      cancelLabel="متابعة التعديل"
      onConfirm={onDiscard}
    />
  );
}
