import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '@/shared/components/ui/Button';
import { Tabs } from '@/shared/components/ui/Tabs';
import { WALLET_ICONS } from '../lib/transactionTypes';
import { BuyPointsDialog } from './BuyPointsDialog';
import { PaymentsPanel } from './PaymentsPanel';
import { TransactionsPanel } from './TransactionsPanel';
import { WalletBalance } from './WalletBalance';
import { WalletIcon } from './WalletIcon';

type WalletSection = 'transactions' | 'payments';

/** Query params that open the buy dialog: `?buy=1`, optional `&need=<points>&returnTo=<path>`. */
const BUY_PARAMS = ['buy', 'need', 'returnTo'] as const;

/** «محفظتي» tab of `/me`: balance, how holds work, then the transactions or my payments. */
export function WalletTab() {
  const [section, setSection] = useState<WalletSection>('transactions');
  const [params, setParams] = useSearchParams();
  const [retryPackageId, setRetryPackageId] = useState<string>();
  const buyOpen = params.get('buy') === '1';
  const need = Number(params.get('need'));

  function setBuyOpen(open: boolean) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (open) next.set('buy', '1');
        else BUY_PARAMS.forEach((key) => next.delete(key));
        return next;
      },
      { replace: !open },
    );
    if (!open) setRetryPackageId(undefined);
  }

  return (
    <section
      aria-labelledby="wallet-heading"
      className="flex flex-col gap-4.5 rounded-2xl border border-border bg-surface-raised p-5 md:px-5.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="wallet-heading" className="text-lg font-bold">
          محفظتي
        </h2>
        <Button className="h-11 font-bold" onClick={() => setBuyOpen(true)}>
          <WalletIcon d={WALLET_ICONS.plus} />
          اشترِ نقاط
        </Button>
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
              onRetry={(payment) => {
                setRetryPackageId(payment.package.id);
                setBuyOpen(true);
              }}
            />
          )}
        </Tabs>
      </div>
      {buyOpen && (
        <BuyPointsDialog
          open
          onOpenChange={setBuyOpen}
          pointsNeeded={Number.isInteger(need) && need > 0 ? need : undefined}
          packageId={retryPackageId}
          returnTo={params.get('returnTo') ?? undefined}
        />
      )}
    </section>
  );
}
