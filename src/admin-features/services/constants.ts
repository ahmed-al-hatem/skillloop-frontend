import type { LabelIconName } from '@/shared/lib/labelIcons';
import type { ServiceStatus } from './schemas/service.schema';

type BadgeSpec = { label: string; icon: LabelIconName };

export const serviceStatusBadge = {
  ACTIVE: { label: 'منشورة', icon: 'review' },
  PAUSED: { label: 'متوقفة مؤقتاً', icon: 'paused' },
  ARCHIVED: { label: 'مؤرشفة', icon: 'archived' },
} as const satisfies Record<ServiceStatus, BadgeSpec>;

/** 🟡 `isHidden`: the provider is suspended, so the service is out of the market. */
export const hiddenServiceBadge = {
  label: 'مخفية (عضو موقوف)',
  icon: 'hidden',
} as const satisfies BadgeSpec;
