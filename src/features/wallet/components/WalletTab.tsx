import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Tabs } from '@/shared/components/ui/Tabs';
import { ROUTES } from '@/shared/constants/routes';
import { useBuyPointsHref } from '../hooks/useBuyPointsHref';
import { paymentDestination } from '../lib/buyErrors';
import { WALLET_ICONS } from '../lib/transactionTypes';
import { PaymentsPanel } from './PaymentsPanel';
import { TransactionsPanel } from './TransactionsPanel';
import { WalletBalance } from './WalletBalance';
import { WalletIcon } from './WalletIcon';

type WalletSection = 'transactions' | 'payments';

/** «محفظتي» tab of `/me`: balance, how holds work, then the transactions or my payments. */
export function WalletTab() {
  const [section, setSection] = useState<WalletSection>('transactions');
  const buyHref = useBuyPointsHref();
  const navigate = useNavigate();

  return (
    <section
      aria-labelledby="wallet-heading"
      className="flex flex-col gap-4.5 rounded-2xl border border-border bg-surface-raised p-5 md:px-5.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="wallet-heading" className="text-lg font-bold">
          محفظتي
        </h2>
        <Link
          to={buyHref}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 font-bold text-primary-foreground hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none"
        >
          <WalletIcon d={WALLET_ICONS.plus} />
          اشترِ نقاط
        </Link>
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
