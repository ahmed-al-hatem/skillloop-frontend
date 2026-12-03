import { toApiError } from '@/shared/api/client';
import { ROUTES } from '@/shared/constants/routes';

export type AccountBlock = 'EMAIL_NOT_VERIFIED' | 'PHONE_REQUIRED';

/** What the buy dialog shows for a failed `POST /payments`. */
export type BuyError =
  { kind: 'account'; block: AccountBlock } | { kind: 'message'; title: string; message: string };

const TITLES: Record<string, string> = {
  PACKAGE_NOT_AVAILABLE: 'هذه الباقة لم تعد متاحة',
  LIMIT_REACHED: 'وصلت إلى الحد الأقصى لعمليات الشراء',
  RATE_LIMITED: 'طلبات كثيرة في وقت قصير',
};

const MESSAGES: Record<string, string> = {
  PACKAGE_NOT_AVAILABLE: 'حدّثنا قائمة الباقات، اختر باقة أخرى.',
  LIMIT_REACHED: 'يمكنك إتمام 5 عمليات شراء خلال 24 ساعة. حاول لاحقاً.',
  RATE_LIMITED: 'انتظر قليلاً ثم حاول مرة أخرى.',
};

/** Maps the error codes of `POST /payments` to the dialog's states. */
export function buyError(error: unknown): BuyError {
  const { code, message } = toApiError(error);
  if (code === 'EMAIL_NOT_VERIFIED' || code === 'PHONE_REQUIRED')
    return { kind: 'account', block: code };
  return {
    kind: 'message',
    title: TITLES[code] ?? 'تعذّر بدء عملية الدفع',
    // Known codes get our copy; anything else shows the backend's translated message.
    message: MESSAGES[code] ?? (message || 'حاول مرة أخرى بعد قليل.'),
  };
}

/** `returnTo` only if it is a relative path on our site that the API accepts. */
export function safeReturnTo(value: string | null | undefined) {
  return value && value.length <= 300 && /^\/(?!\/)[^\s\\]*$/.test(value) ? value : undefined;
}

/** The gateway appends `paymentId` to this URL. Keep the member's next destination in the query. */
export function checkoutReturnTo(destination: string | undefined) {
  const next = safeReturnTo(destination);
  return safeReturnTo(
    next ? `${ROUTES.wallet}?${new URLSearchParams({ returnTo: next })}` : undefined,
  );
}

/** Extract the destination saved in a gateway callback or a previous payment. */
export function paymentDestination(returnTo: string | null) {
  const path = safeReturnTo(returnTo);
  if (!path) return undefined;
  const url = new URL(path, window.location.origin);
  return url.pathname === ROUTES.wallet ? safeReturnTo(url.searchParams.get('returnTo')) : path;
}
