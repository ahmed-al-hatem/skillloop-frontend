import { useState } from 'react';
import type { Me } from '@/features/auth';
import { EditProfileDrawer } from './EditProfileDrawer';
import { ProfileIcon } from './ProfileIcon';

const PENCIL = 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z';

export type AboutSectionProps = {
  user: Me;
};

/** «نبذة» on the «الملف» tab (design `ProfileMe`). Editing opens the same drawer as the header. */
export function AboutSection({ user }: AboutSectionProps) {
  const [editing, setEditing] = useState(false);

  return (
    <section
      aria-labelledby="about-title"
      className="flex flex-col gap-3 rounded-[14px] border border-border bg-surface-raised p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="about-title" className="text-lg font-bold">
          نبذة
        </h2>
        {user.bio && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label="تعديل النبذة"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-primary hover:bg-accent"
          >
            <ProfileIcon d={PENCIL} />
            تعديل
          </button>
        )}
      </div>

      {user.bio ? (
        <p dir="auto" className="leading-[1.9] whitespace-pre-line text-foreground/90">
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
