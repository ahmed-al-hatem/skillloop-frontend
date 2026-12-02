import { cn } from '@/shared/lib/cn';
import { ProfileIcon } from './ProfileIcon';

const PLUS = 'M12 5v14M5 12h14';

export type AddServiceCardProps = {
  onClick: () => void;
};

/** The dashed «+» card in «خدماتي», where the next service will appear. Opens the wizard. */
export function AddServiceCard({ onClick }: AddServiceCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="أضف خدمة"
      title="أضف خدمة"
      className={cn(
        'group flex h-full min-h-52 w-full items-center justify-center rounded-[20px] border-2 border-dashed border-border bg-transparent text-muted-foreground',
        'transition-colors duration-micro hover:border-primary hover:bg-accent/40 hover:text-primary',
        'focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none',
      )}
    >
      <ProfileIcon d={PLUS} className="size-9 transition-transform group-hover:scale-110" />
    </button>
  );
}
