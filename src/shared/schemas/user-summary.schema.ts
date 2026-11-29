import { z } from 'zod';

/** `UserSummary` from openapi.yaml: small public card of a member. Never contains email or phone. */
export const UserSummarySchema = z.object({
  id: z.string(),
  fullName: z.string(),
  photoUrl: z.url().nullable(),
  /** 0-5, two decimals. Computed by the backend. */
  ratingAvg: z.number(),
  ratingCount: z.number().int(),
});
export type UserSummary = z.infer<typeof UserSummarySchema>;
