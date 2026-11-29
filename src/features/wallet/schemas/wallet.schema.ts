import { z } from 'zod';

/** `Wallet` from openapi.yaml: the logged-in member's balance. Computed by the backend. */
export const WalletSchema = z.object({
  /** Points the member can spend now. */
  pointsAvailable: z.number().int().min(0),
  /** Points reserved by open bookings. */
  pointsHeld: z.number().int().min(0),
});
export type Wallet = z.infer<typeof WalletSchema>;
