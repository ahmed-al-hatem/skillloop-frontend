import { useState } from 'react';
import { useMutationState } from '@tanstack/react-query';
import { toApiError } from '@/shared/api/client';
import { ErrorState } from '@/shared/components/ErrorState';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useToast } from '@/shared/hooks/useToast';
import { categoryKeys } from '../api/categories.keys';
import { useAdminCategories, useUpdateCategory } from '../api/categories.queries';
import type { UpdateCategoryVariables } from '../api/categories.queries';
import { CategoriesTable } from '../components/CategoriesTable';
import { DeactivateCategoryDialog } from '../components/DeactivateCategoryDialog';
import type { Category } from '../schemas/category.schema';

/**
 * `/admin/categories`: every category with its pricing and an active switch.
 * Activate = low friction (optimistic + Undo toast); deactivate = warning dialog (plan §1.2).
 * Create/edit (drawer) and reorder come in later PRs.
 */
export function CategoriesPage() {
  const categories = useAdminCategories();
  const update = useUpdateCategory();
  const toast = useToast();
  const isOnline = useOnlineStatus();
  // The target outlives `open` so the dialog keeps its title while it animates out.
  const [deactivateTarget, setDeactivateTarget] = useState<Category | null>(null);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const pendingIds = new Set(
    useMutationState({
      filters: { mutationKey: categoryKeys.update(), status: 'pending' },
      select: (m) => (m.state.variables as UpdateCategoryVariables).id,
    }),
  );
  const { data } = categories;
  // Offline before the first load: the query is paused, so say why instead of a skeleton.
  const isPausedEmpty = categories.isPending && categories.fetchStatus === 'paused';

  function setActive(category: Category, isActive: boolean, onUndo?: () => void) {
    update.mutate(
      { id: category.id, body: { isActive } },
      {
        onSuccess: () =>
          onUndo &&
          toast.success(`تم تفعيل «${category.nameAr}»`, {
            description: 'يظهر الآن في نماذج إضافة الخدمات.',
            action: { label: 'تراجع', onClick: onUndo },
          }),
        // The optimistic change is already rolled back by the hook.
        onError: (err) =>
          toast.error(isActive ? 'تعذّر التفعيل' : 'تعذّر التراجع', {
            description: toApiError(err).message,
          }),
      },
    );
  }

  function handleToggle(category: Category, isActive: boolean) {
    if (!isActive) {
      setDeactivateTarget(category);
      setDeactivateOpen(true);
      return;
    }
    // Undo puts it back as it was, without the warning: it only reverts the admin's own action.
    setActive(category, true, () => setActive(category, false));
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 md:p-8">
      <header>
        <h1 className="text-[22px] font-bold">التصنيفات</h1>
        <p className="mt-1 text-[13px] text-muted-foreground">
          لا يوجد حذف، فقط إلغاء تفعيل. تصنيف «أخرى» يبقى مفعّلاً دائماً.
        </p>
      </header>

      {(categories.isError && !data) || isPausedEmpty ? (
        <ErrorState
          error={categories.error}
          message={
            isPausedEmpty ? 'لا يوجد اتصال بالإنترنت. ستظهر التصنيفات عند عودة الاتصال.' : undefined
          }
          onRetry={isOnline ? () => void categories.refetch() : undefined}
          isRetrying={categories.isRefetching}
          className="rounded-xl border bg-surface"
        />
      ) : (
        <CategoriesTable
          data={data}
          isLoading={categories.isPending && !isPausedEmpty}
          pendingIds={pendingIds}
          lockedReason={isOnline ? undefined : 'لا يمكن التعديل دون اتصال.'}
          onToggle={handleToggle}
          onOtherLockedClick={() =>
            toast.error('لا يمكن إلغاء تفعيل «أخرى»', {
              description: 'هذا التصنيف احتياطي لكل خدمة لا تناسب التصنيفات الأخرى.',
            })
          }
        />
      )}

      <DeactivateCategoryDialog
        category={deactivateTarget}
        open={deactivateOpen}
        onOpenChange={setDeactivateOpen}
      />
    </div>
  );
}
