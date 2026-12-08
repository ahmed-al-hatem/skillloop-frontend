import { env } from '@/config/env';
import { WalletIcon } from './WalletIcon';

/** Shown only while the API is faked (MSW): nothing here is a real payment. */
export function MockDataNotice() {
  if (!env.USE_MOCKS) return null;
  return (
    <p
      role="note"
      className="flex items-start gap-2 rounded-xl bg-info-muted px-3.5 py-2.5 text-[13px] leading-relaxed text-info"
    >
      <WalletIcon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01" className="mt-1" />
      <span>
        بيانات تجريبية: هذه نسخة تجريبية، لا يُخصم أي مبلغ حقيقي، والنقاط تُضاف إلى رصيد تجريبي فقط.
      </span>
    </p>
  );
}
