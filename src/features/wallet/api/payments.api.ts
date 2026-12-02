import { api } from '@/shared/api/client';
import { paginatedSchema, type Paginated } from '@/shared/api/types';
import { PaymentSchema, type Payment, type PaymentsParams } from '../schemas/payment.schema';

const PaymentsPageSchema = paginatedSchema(PaymentSchema);

/** `GET /payments` — my points purchases, newest first, optionally of one `status`. */
export async function listPayments(params: PaymentsParams = {}): Promise<Paginated<Payment>> {
  const res = await api.get('/payments', { params });
  return PaymentsPageSchema.parse(res.data);
}

/** `GET /payments/{id}` — one of my payments (the return page after the gateway). 403 / 404 otherwise. */
export async function getPayment(id: string): Promise<Payment> {
  const res = await api.get(`/payments/${id}`);
  return PaymentSchema.parse(res.data);
}
