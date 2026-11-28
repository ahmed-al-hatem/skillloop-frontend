import type { AdminUserDetails } from '../schemas/member.schema';
import { MemberActivityTabs } from './MemberActivityTabs';
import { MemberHeader } from './MemberHeader';
import { MemberPointsAction } from './MemberPointsAction';
import { MemberStatusAction } from './MemberStatusAction';
import { TransactionsCard } from './TransactionsCard';
import { WalletCard } from './WalletCard';

export type MemberDetailProps = { member: AdminUserDetails };

/** The loaded member: profile header, wallet beside the last 20 transactions, activity tabs. */
export function MemberDetail({ member }: MemberDetailProps) {
  return (
    <>
      <MemberHeader
        member={member}
        actions={
          <>
            <MemberPointsAction member={member} />
            <MemberStatusAction member={member} />
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <WalletCard member={member} />
        <TransactionsCard transactions={member.recentTransactions} className="lg:col-span-2" />
      </div>
      <MemberActivityTabs memberId={member.id} />
    </>
  );
}
