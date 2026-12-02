import { api } from '@/shared/api/client';
import { paginatedSchema, type Paginated } from '@/shared/api/types';
import {
  WalletTransactionSchema,
  type WalletTransaction,
  type WalletTransactionsParams,
} from '../schemas/transaction.schema';
import { WalletSchema, type Wallet } from '../schemas/wallet.schema';

/** `GET /wallet` — my balance. Logged-in member only (401 otherwise). */
export async function getWallet(): Promise<Wallet> {
  const res = await api.get('/wallet');
  return WalletSchema.parse(res.data);
}

const TransactionsPageSchema = paginatedSchema(WalletTransactionSchema);

/** `GET /wallet/transactions` — my point movements, newest first, optionally of one `type`. */
export async function listWalletTransactions(
  params: WalletTransactionsParams = {},
): Promise<Paginated<WalletTransaction>> {
  const res = await api.get('/wallet/transactions', { params });
  return TransactionsPageSchema.parse(res.data);
}
