import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAdminCategories } from '@/admin-features/categories';
import { toApiError } from '@/shared/api/client';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { Button } from '@/shared/components/ui/Button';
import { Select, type SelectOption } from '@/shared/components/ui/Select';
import { useToast } from '@/shared/hooks/useToast';
import { suggestionKeys } from '../api/suggestions.keys';
import { useMergeSuggestion } from '../api/suggestions.queries';
import type { CategorySuggestion } from '../schemas/suggestion.schema';

export type MergeSuggestionFormProps = {
  suggestion: CategorySuggestion;
  /** Offline: the choice stays editable but cannot be sent. */
  disabled: boolean;
};

/** Merge panel (medium friction): pick an existing category, then a warning confirm. */
export function MergeSuggestionForm({ suggestion, disabled }: MergeSuggestionFormProps) {
  const categories = useAdminCategories();
  const merge = useMergeSuggestion();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [categoryId, setCategoryId] = useState<string>();
  const [confirmOpen, setConfirmOpen] = useState(false);
  // «أخرى» is where the suggestion comes from, and inactive categories take no new services.
  const options: SelectOption[] = (categories.data ?? [])
    .filter((c) => c.isActive && !c.isOther)
    .map((c) => ({ value: c.id, label: c.nameAr }));
  const target = options.find((o) => o.value === categoryId)?.label ?? '';

  const confirm = async () => {
    if (!categoryId) return;
    try {
      await merge.mutateAsync({ id: suggestion.id, body: { categoryId } });
      toast.success(`دُمج «${suggestion.name}» في «${target}»`, {
        description: 'انتقلت المهارات والخدمات المرتبطة بالاقتراح إلى هذا التصنيف.',
      });
    } catch (err) {
      const error = toApiError(err);
      if (error.code === 'INVALID_STATE_TRANSITION') {
        // Decided meanwhile by someone else: refresh the list, nothing to retry.
        toast.error('تم البت في هذا الاقتراح بالفعل', { description: error.message });
        void queryClient.invalidateQueries({ queryKey: suggestionKeys.lists() });
        return;
      }
      toast.error('تعذّر دمج الاقتراح', {
        description: error.fieldErrors.categoryId ?? error.message,
      });
      throw error;
    }
  };

  return (
    <div className="flex flex-col gap-3 border-t pt-4">
      <div className="flex flex-wrap items-end gap-3">
        <Select
          label="دمج في تصنيف موجود"
          options={options}
          value={categoryId}
          onChange={setCategoryId}
          placeholder={categories.isPending ? 'جارٍ تحميل التصنيفات…' : 'اختر تصنيفاً'}
          disabled={!categories.data}
          error={categories.isError ? 'تعذّر تحميل التصنيفات.' : undefined}
          className="min-w-56 flex-1 sm:max-w-80"
        />
        {categories.isError && (
          <Button
            variant="outline"
            isLoading={categories.isRefetching}
            onClick={() => void categories.refetch()}
          >
            إعادة المحاولة
          </Button>
        )}
        <Button
          disabled={disabled || !categoryId}
          onClick={() => setConfirmOpen(true)}
          className="ms-auto"
        >
          دمج…
        </Button>
      </div>
      <p className="text-[13px] text-muted-foreground">
        الخدمات المصنفة «أخرى» بهذا الاقتراح تنتقل إلى التصنيف المختار.
      </p>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        risk="medium"
        title={
          <>
            دمج «<bdi>{suggestion.name}</bdi>» في «<bdi>{target}</bdi>»؟
          </>
        }
        effect={`تنتقل المهارات والخدمات المصنفة «أخرى» بهذا الاقتراح إلى «${target}»، ويُغلق الاقتراح.`}
        confirmLabel="دمج الاقتراح"
        pendingLabel="جارٍ الدمج…"
        disabledReason={disabled ? 'لا يمكن الدمج دون اتصال بالإنترنت.' : undefined}
        isPending={merge.isPending}
        onConfirm={confirm}
      />
    </div>
  );
}
