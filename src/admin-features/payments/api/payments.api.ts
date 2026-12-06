import { api } from '@/shared/api/client';
import { paginatedSchema } from '@/shared/api/types';
import { AdminPaymentSchema, type PaymentParams } from '../payment.schema';

const base = '/admin/payments';
const page = paginatedSchema(AdminPaymentSchema);

export async function getAdminPayments(params: PaymentParams) {
  return page.parse((await api.get(base, { params })).data);
}

export async function getAdminPayment(id: string) {
  return AdminPaymentSchema.parse((await api.get(`${base}/${id}`)).data);
}
