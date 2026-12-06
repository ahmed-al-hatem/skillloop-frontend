import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { Ltr } from '@/shared/components/ui/Ltr';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { RESOLVE_GATE_TEXT } from '../constants';
import { formatEntityRef } from '../lib/entityRef';
import { previewSplit } from '../lib/resolvePreview';
import type { AdminDispute } from '../schemas/dispute.schema';
import type { ResolveDisputeRequest } from '../schemas/resolve-form.schema';

export type ResolveConfirmDialogProps = {
  dispute: AdminDispute;
  /** The decision waiting for confirmation; `null` closes the dialog. */
  request: ResolveDisputeRequest | null;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
  isPending: boolean;
  offline: boolean;
};

/** Last step before resolving: the points each side gets, and a tick that the decision is final. */
export function ResolveConfirmDialog({
  dispute,
  request,
  onCancel,
  onConfirm,
  isPending,
  offline,
}: ResolveConfirmDialogProps) {
  const split = request ? previewSplit(dispute.booking.pricePoints, request.receiverPercent) : null;

  return (
    <ConfirmDialog
      open={request !== null}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
      risk="high"
      iconTone="warning"
      confirmVariant="primary"
      title={
        <>
          تأكيد حل النزاع <Ltr>{formatEntityRef(dispute)}</Ltr>
        </>
      }
      description={
        split && (
          <>
            معاينة: المستلم يحصل على <PointsAmount value={split.receiver} /> ومقدم الخدمة على{' '}
            <PointsAmount value={split.provider} />.
          </>
        )
      }
      acknowledge={
        <>
          أفهم أن هذا القرار <b className="text-danger">نهائي ولا يمكن التراجع عنه</b>، وأن ملاحظتي
          ستظهر للطرفين.
        </>
      }
      cancelLabel="رجوع"
      confirmLabel="تأكيد الحل النهائي"
      pendingLabel="جارٍ حل النزاع…"
      isPending={isPending}
      disabledReason={offline ? RESOLVE_GATE_TEXT.offline : undefined}
      onConfirm={onConfirm}
    />
  );
}
