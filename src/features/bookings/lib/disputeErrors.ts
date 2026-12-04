import type { ApiRequestError } from '@/shared/api/client';

/** Shown when a dispute request fails for a reason the user can retry (network, 5xx, …). */
export const DISPUTE_RETRY_MESSAGE = 'لم يُرسَل شيء. تحقّق من الاتصال ثم أعد المحاولة.';

/**
 * Arabic text for the contract's final dispute errors (the form can't succeed by retrying, so the
 * dialog closes and the data refreshes). `null` means the error is worth a retry.
 */
export function finalDisputeError(error: ApiRequestError): string | null {
  if (error.code === 'ALREADY_EXISTS') return 'أرسلت ردك على هذا النزاع من قبل.';
  if (error.code === 'DISPUTE_EXISTS') return 'فُتح نزاع على هذا الحجز من قبل.';
  if (error.code === 'INVALID_STATE_TRANSITION')
    return 'تغيّرت حالة الحجز أو النزاع، ولم يعد هذا الإجراء متاحاً.';
  if (error.status === 403) return 'لا يمكنك تنفيذ هذا الإجراء على هذا النزاع.';
  if (error.status === 404) return 'لم نجد هذا النزاع أو الحجز.';
  return null;
}
