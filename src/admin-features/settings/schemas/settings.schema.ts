import { z } from 'zod';

const atLeast = (min: number) => z.number().int().min(min);
const percent = z.number().int().min(0).max(100);

export const LevelMultiplierSchema = z.object({
  BEGINNER: z.number(),
  INTERMEDIATE: z.number(),
  EXPERT: z.number(),
});

export const ComplexityMultiplierSchema = z.object({
  SIMPLE: z.number(),
  MEDIUM: z.number(),
  COMPLEX: z.number(),
});

/**
 * `Settings` (SRS §18) from `GET` / `PATCH /admin/settings`. Keys are the backend's dotted names.
 *
 * Every key is optional on purpose (plan §10.1): the form shows only the keys that come back, so a
 * key the backend drops is hidden instead of breaking the page. Unknown keys are stripped.
 * The last four are 🟡 (plan §11.2, admin-openapi draft): they render only once the API sends them.
 */
export const SettingsSchema = z
  .object({
    welcome_points: atLeast(0),
    'pricing.level_multiplier': LevelMultiplierSchema,
    'pricing.complexity_multiplier': ComplexityMultiplierSchema,
    'pricing.provider_adjust_percent': percent,
    'matching.balanced_percent': percent,
    'booking.pending_expiry_hours': atLeast(1),
    'booking.auto_complete_hours': atLeast(1),
    'booking.max_change_requests': atLeast(0),
    'booking.change_redelivery_days': atLeast(1),
    'booking.receiver_free_cancel_hours': atLeast(0),
    'booking.reminder_hours_before': atLeast(1),
    'dispute.max_images': atLeast(0),
    'dispute.provider_response_hours': atLeast(1),
    'review.window_days': atLeast(1),
    'limits.max_active_services': atLeast(1),
    'limits.max_skills_per_kind': atLeast(1),
    'limits.max_links': atLeast(1),
    'upload.max_image_mb': atLeast(1),
    'auth.access_token_minutes': atLeast(1),
    'auth.refresh_token_days': atLeast(1),
    'auth.verify_email_hours': atLeast(1),
    'auth.reset_password_minutes': atLeast(1),
    'pricing.min_service_points': atLeast(1),
    'matching.same_city_first': z.boolean(),
    'dispute.open_window_hours': atLeast(1),
    'auth.admin_session_hours': z.union([z.literal(1), z.literal(4), z.literal(8)]),
  })
  .partial();
export type Settings = z.infer<typeof SettingsSchema>;
export type SettingKey = keyof Settings;

/** `SettingsUpdate`: send only the keys that changed. A multiplier object is sent whole. */
export const SettingsUpdateSchema = SettingsSchema;
export type SettingsUpdate = z.infer<typeof SettingsUpdateSchema>;
