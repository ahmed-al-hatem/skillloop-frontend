import { useState } from 'react';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/lib/cn';
import { useDeleteMySkill, useMySkills } from '../api/profile.queries';
import { skillName } from '../lib/skills';
import type { Skill, SkillKind } from '../schemas/profile.schema';
import { MAX_SKILLS_PER_KIND } from '../schemas/skill.schema';
import { AddSkillDialog } from './AddSkillDialog';
import { ProfileIcon } from './ProfileIcon';
import { SkillChip } from './SkillChip';

const PLUS = 'M12 5v14M5 12h14';
const LOOP = 'M17 2l4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3';

const KINDS: Record<SkillKind, { title: string; dot: string; empty: string }> = {
  OFFER: {
    title: 'أقدّم',
    dot: 'bg-secondary',
    empty: 'ما المهارة التي تستطيع تعليمها أو تنفيذها لغيرك؟ أضفها ليجدك من يحتاجها.',
  },
  LEARN: {
    title: 'أتعلّم',
    dot: 'bg-primary',
    empty: 'ما الذي تريد تعلّمه؟ أضفه ليقترحك من يستطيع تعليمك.',
  },
};

/**
 * «المهارات» on the «الملف» tab, under «نبذة» (plan §2.1 #1, design `ProfileComponents`): what I
 * offer and what I want to learn, joined by the exchange-loop icon. Matching and «مقترح لك» use
 * them. Max 10 of each kind.
 */
export function SkillsSection() {
  const toast = useToast();
  const skills = useMySkills();
  const deleteSkill = useDeleteMySkill();
  const [adding, setAdding] = useState<SkillKind | null>(null);
  const [toDelete, setToDelete] = useState<Skill | null>(null);
  const all = skills.data ?? [];

  const list = (kind: SkillKind) => {
    const items = all.filter((skill) => skill.kind === kind);
    const full = items.length >= MAX_SKILLS_PER_KIND;
    const { title, dot, empty } = KINDS[kind];
    return (
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <h3 className="flex items-center gap-2 text-sm font-bold">
          <span aria-hidden="true" className={cn('size-2 rounded-full', dot)} />
          {title}
          <span dir="ltr" className="font-latin text-xs font-normal text-muted-foreground">
            {items.length} / {MAX_SKILLS_PER_KIND}
          </span>
        </h3>
        {items.length === 0 && <p className="text-sm text-muted-foreground">{empty}</p>}
        <ul aria-label={`مهارات ${title}`} className="flex flex-wrap gap-2">
          {items.map((skill) => (
            <li key={skill.id}>
              <SkillChip skill={skill} onDelete={() => setToDelete(skill)} />
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => setAdding(kind)}
              disabled={full}
              aria-label={`أضف مهارة إلى «${title}»`}
              title={full ? `وصلت إلى ${MAX_SKILLS_PER_KIND} مهارات` : undefined}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-dashed border-border px-3.5 text-sm text-primary transition-colors hover:border-primary disabled:cursor-not-allowed disabled:text-muted-foreground disabled:hover:border-border"
            >
              <ProfileIcon d={PLUS} className="size-4" />
              أضف مهارة
            </button>
          </li>
        </ul>
      </div>
    );
  };

  return (
    <section
      aria-labelledby="skills-title"
      className="flex flex-col gap-4 rounded-[14px] border border-border bg-surface-raised p-5"
    >
      <h2 id="skills-title" className="text-lg font-bold">
        المهارات
      </h2>

      {skills.isPending ? (
        <Skeleton aria-busy="true" className="h-24 rounded-xl" />
      ) : skills.isError ? (
        <ErrorState
          error={skills.error}
          onRetry={() => void skills.refetch()}
          isRetrying={skills.isRefetching}
        />
      ) : (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          {list('OFFER')}
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center self-center rounded-full bg-accent text-primary sm:mt-6 sm:self-start"
          >
            <ProfileIcon d={LOOP} className="size-4.5 rotate-90 sm:rotate-0" />
          </span>
          {list('LEARN')}
        </div>
      )}

      {adding && (
        <AddSkillDialog initialKind={adding} skills={all} onClose={() => setAdding(null)} />
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        risk="medium"
        iconTone="danger"
        confirmVariant="destructive"
        title={toDelete ? `حذف «${skillName(toDelete)}»؟` : ''}
        description="لن تظهر في ملفك بعد الآن، ولن تُستخدم في اقتراح الشركاء."
        confirmLabel="حذف"
        pendingLabel="جارٍ الحذف…"
        isPending={deleteSkill.isPending}
        onConfirm={async () => {
          if (!toDelete) return;
          const name = skillName(toDelete);
          await deleteSkill.mutateAsync(toDelete.id);
          toast.success('حُذفت المهارة', { description: `«${name}» لم تعد في ملفك.` });
        }}
      />
    </section>
  );
}
