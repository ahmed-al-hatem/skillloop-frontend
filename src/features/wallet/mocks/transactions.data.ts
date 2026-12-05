import { seededTransactions } from '@/mocks/transactions';
import { WalletTransactionSchema } from '../schemas/transaction.schema';

export const mockTransactions = Object.fromEntries(
  Object.entries(seededTransactions).map(([id, history]) => [
    id,
    history.map((transaction) => WalletTransactionSchema.parse(transaction)),
  ]),
);
