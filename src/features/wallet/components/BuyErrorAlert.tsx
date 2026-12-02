import type { BuyError } from '../lib/buyErrors';
import { AccountIncompleteNotice } from './AccountIncompleteNotice';

export type BuyErrorAlertProps = {
  error: BuyError;
};

/** A failed `POST /payments`: the incomplete-account notice, or the error's title and message. */
export function BuyErrorAlert({ error }: BuyErrorAlertProps) {
  if (error.kind === 'account')
    return (
      <AccountIncompleteNotice
        needEmail={error.block === 'EMAIL_NOT_VERIFIED'}
        needPhone={error.block === 'PHONE_REQUIRED'}
      />
    );
  return (
    <div role="alert" className="flex flex-col gap-0.5 rounded-xl bg-danger-muted px-4 py-3">
      <b className="text-sm text-danger">{error.title}</b>
      <span className="text-sm text-foreground/85">{error.message}</span>
    </div>
  );
}
