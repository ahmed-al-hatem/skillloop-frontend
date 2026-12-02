// Public API of the wallet feature. Other code imports ONLY from '@/features/wallet'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export { PAYMENTS_PAGE_SIZE, paymentsKeys, usePayment, usePayments } from './api/payments.queries';
export {
  TRANSACTIONS_PAGE_SIZE,
  useWallet,
  useWalletTransactions,
  walletKeys,
} from './api/wallet.queries';
export { WalletTab } from './components/WalletTab';
export { walletRoutes } from './routes';
export {
  PaymentSchema,
  PaymentStatusSchema,
  PointPackageSchema,
  type Payment,
  type PaymentStatus,
  type PointPackage,
} from './schemas/payment.schema';
export {
  TransactionTypeSchema,
  WalletTransactionSchema,
  type TransactionType,
  type WalletTransaction,
} from './schemas/transaction.schema';
export { WalletSchema, type Wallet } from './schemas/wallet.schema';
