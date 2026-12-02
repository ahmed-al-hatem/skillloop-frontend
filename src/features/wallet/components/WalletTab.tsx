import { useState } from 'react';
import { Tabs } from '@/shared/components/ui/Tabs';
import { PaymentsPanel } from './PaymentsPanel';
import { TransactionsPanel } from './TransactionsPanel';
import { WalletBalance } from './WalletBalance';

type WalletSection = 'transactions' | 'payments';

/** «محفظتي» tab of `/me`: balance, how holds work, then the transactions or my payments. */
export function WalletTab() {
  const [section, setSection] = useState<WalletSection>('transactions');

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
      <div className="border-t border-border pt-4">
        <Tabs
          variant="segmented"
          label="أقسام المحفظة"
          value={section}
          onValueChange={setSection}
          items={[
            { value: 'transactions', label: 'سجل الحركات' },
            { value: 'payments', label: 'دفعاتي' },
          ]}
          panelClassName="pt-4"
        >
          {section === 'transactions' ? <TransactionsPanel /> : <PaymentsPanel />}
        </Tabs>
      </div>
    </section>
  );
}
