import { cn } from '@/shared/lib/cn';
import type { LinkPlatform } from '../lib/linkPlatforms';

export type PlatformIconProps = {
  platform: LinkPlatform;
  className?: string;
};

/** A link platform's icon (design `SocialIcons`), in `currentColor`. Decorative. */
export function PlatformIcon({ platform, className }: PlatformIconProps) {
  return (
    <svg
      viewBox={platform.viewBox ?? '0 0 24 24'}
      fill={platform.filled ? 'currentColor' : 'none'}
      stroke={platform.filled ? 'none' : 'currentColor'}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('size-5 shrink-0', className)}
    >
      <path d={platform.icon} />
    </svg>
  );
}
