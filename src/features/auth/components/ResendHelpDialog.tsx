import badgeOnDarkUrl from '../assets/icons/badge-mail-on-dark.svg';
import badgeOnLightUrl from '../assets/icons/badge-mail-on-light.svg';
import { authStrings } from '../auth.strings';
import { AuthModal } from './AuthModal';
import {
  ResendVerificationPanel,
  type ResendVerificationPanelProps,
} from './ResendVerificationPanel';

const strings = authStrings.resendHelp;

export type ResendHelpDialogProps = ResendVerificationPanelProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * «لم يصلك رابط التحقق؟» on the check-email page. Figma draws it for a phone code; the contract
 * verifies the email by link, so it resends the link instead.
 */
export function ResendHelpDialog({ open, onOpenChange, ...panel }: ResendHelpDialogProps) {
  return (
    <AuthModal
      open={open}
      onOpenChange={onOpenChange}
      variant="compact"
      badge={{ light: badgeOnLightUrl, dark: badgeOnDarkUrl, width: 90, height: 83 }}
      title={strings.title}
      description={
        <>
          <p className="text-muted-foreground">{strings.body}</p>
          <p>{strings.hint}</p>
        </>
      }
    >
      <ResendVerificationPanel {...panel} />
    </AuthModal>
  );
}
