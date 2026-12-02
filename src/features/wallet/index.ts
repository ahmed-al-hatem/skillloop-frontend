// Public API of the wallet feature. Other code imports ONLY from '@/features/wallet'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export {
  TRANSACTIONS_PAGE_SIZE,
  useWallet,
  useWalletTransactions,
  walletKeys,
} from './api/wallet.queries';
export { WalletTab } from './components/WalletTab';
export { walletRoutes } from './routes';
export {
  TransactionTypeSchema,
  WalletTransactionSchema,
  type TransactionType,
  type WalletTransaction,
} from './schemas/transaction.schema';
export { WalletSchema, type Wallet } from './schemas/wallet.schema';
