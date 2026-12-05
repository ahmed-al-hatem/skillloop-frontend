import { seededDisputes } from '@/mocks/disputes';
import { DisputeSchema } from '../schemas/review-dispute.schema';

export { mockImageUrl } from '@/mocks/disputes';
export const mockDisputes = seededDisputes.map((dispute) => DisputeSchema.parse(dispute));
