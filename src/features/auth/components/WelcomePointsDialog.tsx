import { useNavigate } from 'react-router';
import { Button } from '@/shared/components/ui/Button';
import { Dialog } from '@/shared/components/ui/Dialog';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { ROUTES } from '@/shared/constants/routes';
import { authStrings } from '../auth.strings';
import logoBadgeOnDarkUrl from '../assets/icons/badge-logo-on-dark.svg';
import logoBadgeOnLightUrl from '../assets/icons/badge-logo-on-light.svg';

const strings = authStrings.welcome;

export type WelcomePointsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The welcome points from the API response (`pointsAvailable`). Never hard-coded. */
  points: number;
};

/**
 * Shown once, right after the welcome points are granted: after verifying the email, or after a
 * Google member adds a phone. The CTA leaves for the home page until the services page exists.
 */
export function WelcomePointsDialog({ open, onOpenChange, points }: WelcomePointsDialogProps) {
  const navigate = useNavigate();

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      className="items-center gap-5 text-center"
      title={
        <span className="flex flex-col items-center gap-4">
          <img src={logoBadgeOnDarkUrl} alt="" className="size-20 light:hidden" />
          <img src={logoBadgeOnLightUrl} alt="" className="hidden size-20 light:block" />
          <span className="text-xl">{strings.title}</span>
        </span>
      }
      description={strings.body}
    >
      <div className="flex flex-col items-center gap-2 rounded-xl bg-accent px-6 py-4">
        <span className="text-sm text-muted-foreground">{strings.pointsLabel}</span>
        <PointsAmount value={points} size="lg" className="text-4xl font-bold text-primary" />
      </div>
      <Button
        size="lg"
        className="w-full self-stretch"
        onClick={() => void navigate(ROUTES.home, { replace: true })}
      >
        {strings.cta}
      </Button>
    </Dialog>
  );
}
