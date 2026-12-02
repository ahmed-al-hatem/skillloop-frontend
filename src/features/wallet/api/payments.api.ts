import { api } from '@/shared/api/client';
import { listSchema, paginatedSchema, type Paginated } from '@/shared/api/types';
import {
  CreatePaymentResponseSchema,
  PaymentSchema,
  PointPackageSchema,
  type CreatePaymentRequest,
  type CreatePaymentResponse,
  type Payment,
  type PaymentsParams,
  type SubmitPaymentProofRequest,
  type PointPackage,
} from '../schemas/payment.schema';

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

const PackagesSchema = listSchema(PointPackageSchema);

/** `GET /point-packages` — active packages in display order. Public. */
export async function listPointPackages(): Promise<PointPackage[]> {
  const res = await api.get('/point-packages');
  return PackagesSchema.parse(res.data).data;
}

/**
 * `POST /payments` — starts a PENDING purchase and returns the gateway's `checkoutUrl`.
 * 403 `EMAIL_NOT_VERIFIED` / `PHONE_REQUIRED`, 422 `PACKAGE_NOT_AVAILABLE` / `LIMIT_REACHED`,
 * 429 `RATE_LIMITED`.
 */
export async function createPayment(body: CreatePaymentRequest): Promise<CreatePaymentResponse> {
  const res = await api.post('/payments', body);
  return CreatePaymentResponseSchema.parse(res.data);
}

/**
 * PROPOSED, not in openapi.yaml yet: `POST /payments/{id}/proof` (multipart) sends the Sham Cash
 * receipt + transaction number. The payment becomes PENDING_VERIFICATION; points are added only
 * after an admin approves it. Backend must add it to the contract before the real call is used.
 */
export async function submitPaymentProof(
  id: string,
  { transactionId, receipt }: SubmitPaymentProofRequest,
): Promise<Payment> {
  const form = new FormData();
  form.append('transactionId', transactionId);
  form.append('receipt', receipt);
  const res = await api.post(`/payments/${id}/proof`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return PaymentSchema.parse(res.data);
}
