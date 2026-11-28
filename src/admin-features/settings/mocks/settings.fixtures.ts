import type { Settings } from '../schemas/settings.schema';

/**
 * The contract's example values (`openapi.yaml` → `Settings`). The 🟡 keys from the admin draft
 * are left out on purpose: the backend does not send them yet, so the form must hide them.
 */
export const settingsFixture: Settings = {
  welcome_points: 60,
  'pricing.level_multiplier': { BEGINNER: 1, INTERMEDIATE: 1.25, EXPERT: 1.5 },
  'pricing.complexity_multiplier': { SIMPLE: 1, MEDIUM: 1.5, COMPLEX: 2.5 },
  'pricing.provider_adjust_percent': 20,
  'matching.balanced_percent': 20,
  'booking.pending_expiry_hours': 48,
  'booking.auto_complete_hours': 72,
  'booking.max_change_requests': 2,
  'booking.change_redelivery_days': 3,
  'booking.receiver_free_cancel_hours': 24,
  'booking.reminder_hours_before': 24,
  'dispute.max_images': 5,
  'dispute.provider_response_hours': 48,
  'review.window_days': 14,
  'limits.max_active_services': 10,
  'limits.max_skills_per_kind': 10,
  'limits.max_links': 10,
  'upload.max_image_mb': 5,
  'auth.access_token_minutes': 15,
  'auth.refresh_token_days': 30,
  'auth.verify_email_hours': 24,
  'auth.reset_password_minutes': 60,
};
