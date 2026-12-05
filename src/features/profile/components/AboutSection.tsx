import { useState } from 'react';
import type { Me } from '@/features/auth';
import { EditProfileDrawer } from './EditProfileDrawer';
import { ProfileIcon } from './ProfileIcon';
import { SectionHeading } from './SectionHeading';

const PENCIL = 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z';

export type AboutSectionProps = {
  user: Me;
};

/** «نبذة» on the «الملف» tab (design `ProfileTabsV3`). Editing opens the same drawer as the header. */
export function AboutSection({ user }: AboutSectionProps) {
  const [editing, setEditing] = useState(false);

  return (
    <section
      aria-labelledby="about-title"
      className="flex flex-col gap-3 rounded-[20px] border border-border-subtle bg-surface-raised px-6 py-5.5 shadow-service"
    >
      <div className="flex items-center justify-between gap-2">
        <SectionHeading id="about-title">نبذة</SectionHeading>
        {user.bio && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label="تعديل النبذة"
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-surface-raised px-3.5 text-[13px] font-semibold text-primary hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ProfileIcon d={PENCIL} className="size-3.75 stroke-2" />
            تعديل
          </button>
        )}
      </div>

      {user.bio ? (
        <p dir="auto" className="text-[15px] leading-[1.9] whitespace-pre-line">
          {user.bio}
        </p>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border p-4">
          <span className="text-sm text-muted-foreground">
            اكتب سطرين عمّا تتقنه، فهذا أول ما يقرؤه من يزور ملفك.
          </span>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-bold text-primary-foreground hover:bg-primary/90"
          >
            <ProfileIcon d={PENCIL} />
            اكتب نبذة
          </button>
        </div>
      )}

      {editing && <EditProfileDrawer user={user} open onOpenChange={setEditing} />}
    </section>
  );
}
