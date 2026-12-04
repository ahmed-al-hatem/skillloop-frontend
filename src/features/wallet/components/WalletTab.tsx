import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Tabs } from '@/shared/components/ui/Tabs';
import { ROUTES } from '@/shared/constants/routes';
import { useBuyPointsHref } from '../hooks/useBuyPointsHref';
import { paymentDestination } from '../lib/buyErrors';
import { PaymentsPanel } from './PaymentsPanel';
import { TransactionsPanel } from './TransactionsPanel';
import { WalletBalance } from './WalletBalance';

type WalletSection = 'transactions' | 'payments';

/** «محفظتي» tab of `/me`: balance, how holds work, then the transactions or my payments. */
export function WalletTab() {
  const [section, setSection] = useState<WalletSection>('transactions');
  const buyHref = useBuyPointsHref();
  const navigate = useNavigate();

  return (
    <section aria-labelledby="wallet-heading" className="flex flex-col gap-5">
      <h2 id="wallet-heading" className="sr-only">
        محفظتي
      </h2>
      <WalletBalance buyHref={buyHref} />
      <div className="rounded-[28px] border border-primary/10 bg-surface p-4 sm:p-6.5">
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
          {section === 'transactions' ? (
            <TransactionsPanel />
          ) : (
            <PaymentsPanel
              onRetry={(payment) =>
                void navigate(
                  ROUTES.checkoutPackage(payment.package.id, paymentDestination(payment.returnTo)),
                )
              }
            />
          )}
        </Tabs>
      </div>
    </section>
  );
}
