import { TransactionsPanel } from './TransactionsPanel';
import { WalletBalance } from './WalletBalance';

/** «محفظتي» tab of `/me`: balance, how holds work, and the transactions history. */
export function WalletTab() {
  return (
    <section
      aria-labelledby="wallet-heading"
      className="flex flex-col gap-4.5 rounded-2xl border border-border bg-surface-raised p-5 md:px-5.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="wallet-heading" className="text-lg font-bold">
          محفظتي
        </h2>
      </div>
      <WalletBalance />
      <div className="flex flex-col gap-3.5 border-t border-border pt-4">
        <h3 className="text-sm font-bold">سجل الحركات</h3>
        <TransactionsPanel />
      </div>
    </section>
  );
}
