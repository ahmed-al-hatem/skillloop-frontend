import { AdminUserDetailsSchema } from '@/admin-features/members';
import { api } from '@/shared/api/client';
import { paginatedSchema } from '@/shared/api/types';
import {
  AdminVerificationSchema,
  ReasonRequestSchema,
  type VerificationParams,
} from '../verification.schema';

const base = '/admin/verification-requests';
const page = paginatedSchema(AdminVerificationSchema);

export async function listVerificationRequests(params: VerificationParams) {
  return page.parse((await api.get(base, { params })).data);
}

export async function getVerificationRequest(id: string) {
  return AdminVerificationSchema.parse((await api.get(`${base}/${id}`)).data);
}

export async function decideVerificationRequest(
  id: string,
  decision: 'approve' | 'reject',
  reason?: string,
) {
  const body = decision === 'reject' ? ReasonRequestSchema.parse({ reason }) : undefined;
  return AdminVerificationSchema.parse((await api.post(`${base}/${id}/${decision}`, body)).data);
}

export async function revokeVerifiedBadge(userId: string, reason: string) {
  const response = await api.post(
    `/admin/users/${userId}/remove-badge`,
    ReasonRequestSchema.parse({ reason }),
  );
  return AdminUserDetailsSchema.parse(response.data);
}
