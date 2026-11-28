import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toApiError } from '@/shared/api/client';
import { Button } from '@/shared/components/ui/Button';
import { Ltr } from '@/shared/components/ui/Ltr';
import { useToast } from '@/shared/hooks/useToast';
import { formatDate, formatNumber } from '@/shared/lib/format';
import { suggestionKeys } from '../api/suggestions.keys';
import { useRejectSuggestion } from '../api/suggestions.queries';
import type { CategorySuggestion } from '../schemas/suggestion.schema';
import { ApproveSuggestionForm } from './ApproveSuggestionForm';
import { MergeSuggestionForm } from './MergeSuggestionForm';

type Panel = 'approve' | 'merge' | null;

export type SuggestionCardProps = {
  suggestion: CategorySuggestion;
  /** Offline: every decision is disabled. */
  disabled: boolean;
};

/**
 * One pending suggestion. Approve and merge open a panel below (medium friction, confirmed);
 * reject is low friction and acts at once. The contract has no undo, so the toast has none.
 */
export function SuggestionCard({ suggestion, disabled }: SuggestionCardProps) {
  const [panel, setPanel] = useState<Panel>(null);
  const toggle = (next: Exclude<Panel, null>) => setPanel((p) => (p === next ? null : next));
  const reject = useRejectSuggestion();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { id, name, requestCount, createdAt, examples } = suggestion;
  const titleId = `suggestion-${id}`;

  const onReject = async () => {
    try {
      await reject.mutateAsync(id);
      toast.success(`رُفض اقتراح «${name}»`, {
        description: 'تبقى المهارات والخدمات تحت «أخرى» باسمها المخصص.',
      });
    } catch (err) {
      const error = toApiError(err);
      if (error.code === 'INVALID_STATE_TRANSITION') {
        void queryClient.invalidateQueries({ queryKey: suggestionKeys.lists() });
      }
      toast.error('تعذّر رفض الاقتراح', { description: error.message });
    }
  };

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-xl border bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Ltr className="text-lg leading-none font-bold">{formatNumber(requestCount)}</Ltr>
          <span className="mt-1 text-[11px]">طلب</span>
        </div>
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-base font-bold">
            <bdi>{name}</bdi>
          </h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            أول طلب {formatDate(createdAt)}
            {examples && examples.length > 0 && (
              <> · أمثلة: {examples.map((e) => `«${e}»`).join('، ')}</>
            )}
          </p>
        </div>
        <div className="flex gap-2 max-sm:w-full">
          {(
            [
              ['approve', 'قبول'],
              ['merge', 'دمج'],
            ] as const
          ).map(([key, label]) => (
            <Button
              key={key}
              variant={panel === key ? 'primary' : 'outline'}
              aria-pressed={panel === key}
              aria-expanded={panel === key}
              onClick={() => toggle(key)}
              className="max-sm:flex-1"
            >
              {label}
            </Button>
          ))}
          <Button
            variant="outline"
            disabled={disabled}
            isLoading={reject.isPending}
            onClick={() => void onReject()}
            aria-label={`رفض «${name}»`}
            className="border-danger/40 text-danger hover:bg-danger-muted hover:text-danger max-sm:flex-1"
          >
            رفض
          </Button>
        </div>
      </div>
      {panel === 'approve' && <ApproveSuggestionForm suggestion={suggestion} disabled={disabled} />}
      {panel === 'merge' && <MergeSuggestionForm suggestion={suggestion} disabled={disabled} />}
    </article>
  );
}
