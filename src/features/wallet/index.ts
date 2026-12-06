// Public API of the wallet feature. Other code imports ONLY from '@/features/wallet'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export {
  PAYMENTS_PAGE_SIZE,
  paymentsKeys,
  useCreatePayment,
  usePayment,
  usePayments,
  usePointPackages,
} from './api/payments.queries';
export {
  TRANSACTIONS_PAGE_SIZE,
  useWallet,
  useWalletTransactions,
  walletKeys,
} from './api/wallet.queries';
export { BuyPointsHost } from './components/BuyPointsHost';
export { Coin3D, type Coin3DProps } from './components/Coin3D';
export { PointsCelebrationHost } from './components/PointsCelebrationHost';
export {
  celebratePoints,
  holdShownPoints,
  POINTS_FALLBACK_ATTR,
  POINTS_TARGET_ATTR,
  useShownPoints,
} from './lib/pointsCelebration';
export { PaymentResultHost } from './components/PaymentResultHost';
export { BuyPointsDialog, type BuyPointsDialogProps } from './components/BuyPointsDialog';
export { useBuyPointsHref, type UseBuyPointsHrefOptions } from './hooks/useBuyPointsHref';
export { useCelebrateArrival } from './hooks/useCelebrateArrival';
export { WalletTab } from './components/WalletTab';
export { walletRoutes } from './routes';
export {
  CreatePaymentRequestSchema,
  CreatePaymentResponseSchema,
  PaymentSchema,
  PaymentStatusSchema,
  PointPackageSchema,
  type CreatePaymentRequest,
  type CreatePaymentResponse,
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

export { formatPrice } from './lib/payments';
