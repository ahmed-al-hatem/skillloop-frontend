import { api } from '@/shared/api/client';
import { WalletSchema, type Wallet } from '../schemas/wallet.schema';

/** `GET /wallet` — my balance. Logged-in member only (401 otherwise). */
export async function getWallet(): Promise<Wallet> {
  const res = await api.get('/wallet');
  return WalletSchema.parse(res.data);
}
