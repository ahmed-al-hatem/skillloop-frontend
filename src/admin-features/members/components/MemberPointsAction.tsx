import { useState } from 'react';
import { Button } from '@/shared/components/ui/Button';
import type { AdminUserDetails } from '../schemas/member.schema';
import { PlusIcon } from './PlusIcon';
import { PointsAdjustmentDialog } from './PointsAdjustmentDialog';

export type MemberPointsActionProps = { member: AdminUserDetails };

/** Header button «تعديل النقاط» with its dialog. */
export function MemberPointsAction({ member }: MemberPointsActionProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-11 rounded-[10px] bg-surface font-semibold"
      >
        <PlusIcon />
        تعديل النقاط
      </Button>
      <PointsAdjustmentDialog member={member} open={open} onOpenChange={setOpen} />
    </>
  );
}
