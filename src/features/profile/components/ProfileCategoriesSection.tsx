import { useState } from 'react';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { useToast } from '@/shared/hooks/useToast';
import { useDeleteMyCategory, useMyCategories } from '../api/profile.queries';
import { profileCategoryName } from '../lib/profileCategories';
import type { ProfileCategory } from '../schemas/profile.schema';
import { AddProfileCategoryDialog } from './AddProfileCategoryDialog';
import { ProfileCategoryChip } from './ProfileCategoryChip';
import { ProfileIcon } from './ProfileIcon';

const PLUS = 'M12 5v14M5 12h14';

export function ProfileCategoriesSection() {
  const toast = useToast();
  const categories = useMyCategories();
  const deleteCategory = useDeleteMyCategory();
  const [adding, setAdding] = useState(false);
  const [toDelete, setToDelete] = useState<ProfileCategory | null>(null);
  const items = categories.data ?? [];

  return (
    <section
      aria-labelledby="profile-categories-title"
      className="flex flex-col gap-4 rounded-[14px] border border-border bg-surface-raised p-5"
    >
      <h2 id="profile-categories-title" className="text-lg font-bold">
        تصنيفات ملفي
      </h2>

      {categories.isPending ? (
        <Skeleton aria-busy="true" className="h-24 rounded-xl" />
      ) : categories.isError ? (
        <ErrorState
          error={categories.error}
          onRetry={() => void categories.refetch()}
          isRetrying={categories.isRefetching}
        />
      ) : (
        <>
          {items.length === 0 && (
            <p className="text-sm text-muted-foreground">لم تضف أي تصنيف إلى ملفك بعد.</p>
          )}
          <ul aria-label="تصنيفات ملفي" className="flex flex-wrap gap-2">
            {items.map((item) => (
              <li key={item.id}>
                <ProfileCategoryChip item={item} onDelete={() => setToDelete(item)} />
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-dashed border-border px-3.5 text-sm text-primary transition-colors hover:border-primary"
              >
                <ProfileIcon d={PLUS} className="size-4" />
                أضف تصنيفاً
              </button>
            </li>
          </ul>
        </>
      )}

      {adding && <AddProfileCategoryDialog items={items} onClose={() => setAdding(false)} />}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        risk="medium"
        iconTone="danger"
        confirmVariant="destructive"
        title={toDelete ? `حذف «${profileCategoryName(toDelete)}»؟` : ''}
        description="سيُزال هذا التصنيف من ملفك."
        confirmLabel="حذف"
        pendingLabel="جارٍ الحذف…"
        isPending={deleteCategory.isPending}
        onConfirm={async () => {
          if (!toDelete) return;
          const name = profileCategoryName(toDelete);
          await deleteCategory.mutateAsync(toDelete.id);
          toast.success('حُذف التصنيف', { description: `«${name}» لم يعد في ملفك.` });
        }}
      />
    </section>
  );
}
