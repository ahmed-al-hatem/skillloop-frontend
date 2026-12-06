import { useQuery } from '@tanstack/react-query';
import type { PaymentParams } from '../payment.schema';
import { getAdminPayment, getAdminPayments } from './payments.api';

const key = ['admin', 'payments'] as const;

export function useAdminPayments(params: PaymentParams, enabled: boolean) {
  return useQuery({
    queryKey: [...key, 'list', params],
    queryFn: () => getAdminPayments(params),
    enabled,
  });
}

export function useAdminPayment(id: string) {
  return useQuery({
    queryKey: [...key, 'detail', id],
    queryFn: () => getAdminPayment(id),
    enabled: Boolean(id),
  });
}
