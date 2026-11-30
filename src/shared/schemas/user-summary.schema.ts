import { z } from 'zod';

/** `UserSummary` from openapi.yaml: small public card of a member. Never contains email or phone. */
export const UserSummarySchema = z.object({
  id: z.string(),
  fullName: z.string(),
  photoUrl: z.url().nullable(),
  /** 0-5, two decimals. Computed by the backend. */
  ratingAvg: z.number(),
  ratingCount: z.number().int(),
  /**
   * openapi.yaml 1.3.0: true when an admin approved the member's verified badge (SRS 5.8).
   * Optional until every mock and the backend send it; treat a missing value as false.
   */
  hasVerifiedBadge: z.boolean().optional(),
});
export type UserSummary = z.infer<typeof UserSummarySchema>;
