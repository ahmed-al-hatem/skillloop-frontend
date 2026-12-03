import { useState } from 'react';
import { DiscardChangesDialog } from '@/shared/components/DiscardChangesDialog';
import { Dialog } from '@/shared/components/ui/Dialog';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { useAdjustPoints } from '../api/members.queries';
import type { AdminUserDetails } from '../schemas/member.schema';
import { PlusIcon } from './PlusIcon';
import { PointsAdjustmentForm } from './PointsAdjustmentForm';

export type PointsAdjustmentDialogProps = {
  member: AdminUserDetails;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Points adjustment dialog (MemberDialogs artboard). Esc is blocked while the request runs. */
export function PointsAdjustmentDialog({
  member,
  open,
  onOpenChange,
}: PointsAdjustmentDialogProps) {
  const adjust = useAdjustPoints(member.id);
  const pending = adjust.isPending;
  const [dirty, setDirty] = useState(false);
  const guard = useDiscardGuard({
    isDirty: dirty,
    isBusy: pending,
    onClose: () => onOpenChange(false),
  });

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => (next ? onOpenChange(true) : guard.requestClose())}
        title={
          <>
            تعديل نقاط <bdi>{member.fullName}</bdi>
          </>
        }
        icon={<PlusIcon />}
        dismissible={!pending}
        closeOnBackdropClick={false}
      >
        <PointsAdjustmentForm
          member={member}
          adjust={adjust}
          onDone={() => onOpenChange(false)}
          onCancel={guard.requestClose}
          onDirtyChange={setDirty}
        />
      </Dialog>
      <DiscardChangesDialog
        open={guard.confirmOpen}
        onOpenChange={guard.setConfirmOpen}
        onDiscard={guard.discard}
      />
    </>
  );
}
