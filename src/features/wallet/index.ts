// Public API of the wallet feature. Other code imports ONLY from '@/features/wallet'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export { useWallet, walletKeys } from './api/wallet.queries';
export { WalletSchema, type Wallet } from './schemas/wallet.schema';
