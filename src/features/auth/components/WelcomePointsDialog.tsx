import { useNavigate } from 'react-router';
import { Button } from '@/shared/components/ui/Button';
import { ROUTES } from '@/shared/constants/routes';
import { formatPoints } from '@/shared/lib/format';
import giftUrl from '../assets/icons/gift.svg';
import logoBadgeOnDarkUrl from '../assets/icons/badge-logo-on-dark.svg';
import logoBadgeOnLightUrl from '../assets/icons/badge-logo-on-light.svg';
import { authStrings } from '../auth.strings';
import { AuthModal } from './AuthModal';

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
    <AuthModal
      open={open}
      onOpenChange={onOpenChange}
      badge={{ light: logoBadgeOnLightUrl, dark: logoBadgeOnDarkUrl, width: 100, height: 93 }}
      title={strings.title}
      description={<p>{strings.body}</p>}
    >
      <div className="flex w-full flex-col items-center gap-1 rounded-2xl bg-band p-3">
        <img src={giftUrl} alt="" width={100} height={100} />
        <p className="text-2xl leading-8 font-semibold text-primary">
          <bdi dir="ltr" className="font-latin tabular-nums">
            {formatPoints(points, { signed: true })}
          </bdi>{' '}
          {strings.pointsUnit}
        </p>
        <p className="leading-[26px] font-semibold">{strings.giftLabel}</p>
        <p className="text-xs">{strings.giftHint}</p>
      </div>
      <div className="flex w-full flex-col items-center gap-5 p-4">
        <Button
          size="lg"
          className="w-full rounded-[14px] text-lg font-bold"
          onClick={() => void navigate(ROUTES.home, { replace: true })}
        >
          {strings.cta}
        </Button>
        <p className="text-xs">{strings.footnote}</p>
      </div>
    </AuthModal>
  );
}
