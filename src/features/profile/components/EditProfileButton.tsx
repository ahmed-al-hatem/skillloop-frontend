import { useEffect, useRef, useState } from 'react';
import type { Me } from '@/features/auth';
import { cn } from '@/shared/lib/cn';
import { EditProfileDrawer } from './EditProfileDrawer';
import { ProfileIcon } from './ProfileIcon';

const PENCIL = 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z';

export type EditProfileButtonProps = {
  user: Me;
  className?: string;
};

/** «تعديل المعلومات» in the profile header; opens the edit drawer. */
export function EditProfileButton({ user, className }: EditProfileButtonProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // The drawer unmounts on close, so the dialog can't restore focus itself: give it back to the
  // button once the page is no longer inert.
  useEffect(() => {
    if (wasOpen.current && !open) buttonRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="تعديل المعلومات"
        title="تعديل المعلومات"
        className={cn(
          'flex size-11 items-center justify-center rounded-[14px] bg-primary text-primary-foreground shadow-service transition-colors duration-micro hover:bg-primary/90',
          'focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none',
          className,
        )}
      >
        <ProfileIcon d={PENCIL} />
      </button>
      {open && <EditProfileDrawer user={user} open={open} onOpenChange={setOpen} />}
    </>
  );
}
