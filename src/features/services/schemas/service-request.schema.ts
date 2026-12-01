import { z } from 'zod';
import type { Complexity, SessionLevel } from './service.schema';

/* The price quote and service rules, copied from openapi.yaml (components/schemas). */

/** Session lengths in minutes (setting `services.session_durations`). */
export const SESSION_DURATIONS = [60, 120] as const;
/** Most ACTIVE services one member can have (`SRV-10`). The server answers `LIMIT_REACHED`. */
export const MAX_ACTIVE_SERVICES = 10;

export const SessionDurationSchema = z.union([z.literal(60), z.literal(120)]);
export type SessionDuration = z.infer<typeof SessionDurationSchema>;

/** `PriceQuote` of `GET /pricing/quote`. The price input is limited to `minAllowed`–`maxAllowed`. */
export const PriceQuoteSchema = z.object({
  suggested: z.number().int(),
  minAllowed: z.number().int(),
  maxAllowed: z.number().int(),
  categoryMin: z.number().int(),
  categoryMax: z.number().int(),
});
export type PriceQuote = z.infer<typeof PriceQuoteSchema>;

/** Query of `GET /pricing/quote`: sessions send `durationMinutes` + `level`, deliverables `complexity`. */
export type PriceQuoteParams =
  | { categoryId: string; type: 'SESSION'; durationMinutes: SessionDuration; level: SessionLevel }
  | { categoryId: string; type: 'DELIVERABLE'; complexity: Complexity };
