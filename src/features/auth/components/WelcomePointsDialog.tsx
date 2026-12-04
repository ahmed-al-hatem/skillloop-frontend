import { useRef, type ReactNode } from 'react';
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
  /** The welcome points just granted by the API. Never hard-coded. */
  points: number;
  /** Picture above the amount (default: the gift), e.g. the 3D points coin. */
  icon?: ReactNode;
  /**
   * Called once when the member closes the dialog in any way (CTA, close button, Esc), with the
   * picture's element so coins can fly out of it. With it, the CTA stays on the page.
   */
  onClaim?: (source: HTMLElement | null) => void;
  /** After `onClaim`, while coins leave the picture: the dialog stays open and can't be closed. */
  claiming?: boolean;
};

/**
 * Shown once, right after the welcome points are granted: after verifying the email, or after a
 * Google member adds a phone. The CTA leaves for the home page until the services page exists;
 * with `onClaim` (shown on the home page) it just closes the dialog.
 */
export function WelcomePointsDialog({
  open,
  onOpenChange,
  points,
  icon,
  onClaim,
  claiming = false,
}: WelcomePointsDialogProps) {
  const navigate = useNavigate();
  const iconRef = useRef<HTMLDivElement>(null);

  const handleOpenChange = (next: boolean) => {
    if (claiming) return;
    if (!next) onClaim?.(iconRef.current);
    onOpenChange(next);
  };

  return (
    <AuthModal
      open={open}
      onOpenChange={handleOpenChange}
      dismissible={!claiming}
      badge={{ light: logoBadgeOnLightUrl, dark: logoBadgeOnDarkUrl, width: 100, height: 93 }}
      title={strings.title}
      description={<p>{strings.body}</p>}
    >
      <div className="flex w-full flex-col items-center gap-1 rounded-2xl bg-band p-3">
        <div ref={iconRef} className="flex size-[100px] items-center justify-center">
          {icon ?? <img src={giftUrl} alt="" width={100} height={100} />}
        </div>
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
          disabled={claiming}
          onClick={() =>
            onClaim ? handleOpenChange(false) : void navigate(ROUTES.home, { replace: true })
          }
        >
          {strings.cta}
        </Button>
        <p className="text-xs">{strings.footnote}</p>
      </div>
    </AuthModal>
  );
}
