import { Dialog } from '@/shared/components/ui/Dialog';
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

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={
        <>
          تعديل نقاط <bdi>{member.fullName}</bdi>
        </>
      }
      icon={<PlusIcon />}
      dismissible={!pending}
      closeOnBackdropClick={false}
    >
      <PointsAdjustmentForm member={member} adjust={adjust} onDone={() => onOpenChange(false)} />
    </Dialog>
  );
}
