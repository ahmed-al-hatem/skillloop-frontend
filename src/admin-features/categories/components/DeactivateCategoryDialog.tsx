import { toApiError } from '@/shared/api/client';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useToast } from '@/shared/hooks/useToast';
import { useUpdateCategory } from '../api/categories.queries';
import type { Category } from '../schemas/category.schema';

export type DeactivateCategoryDialogProps = {
  /** Kept while the dialog closes so its title does not flash. */
  category: Category | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * Medium friction (plan §1.2): a warning that explains the effect, then deactivate.
 * Success shows a toast with Undo (re-activates).
 */
export function DeactivateCategoryDialog({
  category,
  open,
  onOpenChange,
}: DeactivateCategoryDialogProps) {
  const update = useUpdateCategory();
  const toast = useToast();
  const isOnline = useOnlineStatus();
  const name = category?.nameAr ?? '';

  async function confirm() {
    if (!category) return;
    const { id } = category;
    try {
      await update.mutateAsync({ id, body: { isActive: false } });
    } catch (err) {
      // Rejecting keeps the dialog open so the admin can retry.
      toast.error('تعذّر إلغاء التفعيل', { description: toApiError(err).message });
      throw err;
    }
    toast.success(`تم إلغاء تفعيل «${name}»`, {
      description: 'لن يظهر في نماذج إضافة الخدمات الجديدة.',
      action: {
        label: 'تراجع',
        onClick: () =>
          update.mutate(
            { id, body: { isActive: true } },
            { onError: (e) => toast.error('تعذّر التراجع', { description: e.message }) },
          ),
      },
    });
  }

  const count = category?.servicesCount;
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      risk="medium"
      title={
        <>
          إلغاء تفعيل «<bdi>{name}</bdi>»؟
        </>
      }
      effect={
        <ul className="list-inside list-disc space-y-1">
          <li>لن يظهر في نماذج إضافة الخدمات الجديدة.</li>
          <li>
            {/* 🟡 `servicesCount` is not in the contract yet: the number shows only when sent. */}
            الخدمات الحالية فيه
            {count !== undefined && (
              <>
                {' '}
                (
                <bdi dir="ltr" className="font-latin font-bold">
                  {count}
                </bdi>
                )
              </>
            )}{' '}
            تبقى ظاهرة ولا تتأثر.
          </li>
          <li>يمكنك إعادة تفعيله في أي وقت.</li>
        </ul>
      }
      cancelLabel="إبقاؤه مفعّلاً"
      confirmLabel="إلغاء تفعيل التصنيف"
      pendingLabel="جارٍ إلغاء التفعيل…"
      disabledReason={isOnline ? undefined : 'لا يمكن إلغاء التفعيل دون اتصال بالإنترنت.'}
      onConfirm={confirm}
    />
  );
}
