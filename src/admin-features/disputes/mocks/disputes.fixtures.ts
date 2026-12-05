import { adminDisputes } from '@/mocks/admin-disputes';
import { AdminDisputeSchema } from '../schemas/dispute.schema';

export { mockAdmin } from '@/mocks/admin-disputes';
export const disputeFixtures = adminDisputes.map((dispute) => AdminDisputeSchema.parse(dispute));
