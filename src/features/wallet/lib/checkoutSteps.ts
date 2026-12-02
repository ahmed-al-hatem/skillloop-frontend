import type { PaymentMethod } from '../schemas/payment.schema';

/** The four steps of the checkout header. Step 3 is named after the chosen way to pay. */
export function checkoutStepNames(method: PaymentMethod) {
  return [
    'الباقة',
    'طريقة الدفع',
    method === 'SHAM_CASH' ? 'التحويل والإثبات' : 'الدفع بالبطاقة',
    'التأكيد',
  ] as const;
}

export type CheckoutStep = 1 | 2 | 3 | 4;
