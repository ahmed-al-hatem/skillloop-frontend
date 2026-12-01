import type { ReactNode } from 'react';
import { Avatar } from '@/shared/components/ui/Avatar';
import { VerifiedBadge } from '@/shared/components/ui/VerifiedBadge';
import type { PublicProfile } from '../schemas/profile.schema';
import { ProfileIcon } from './ProfileIcon';

const ICONS = {
  city: 'M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  since: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z',
};

/** "نوفمبر 2026", Latin digits like the rest of the UI. */
const monthYear = (iso: string) =>
  new Intl.DateTimeFormat('ar-u-nu-latn', { month: 'long', year: 'numeric' }).format(new Date(iso));

export type ProfileIdentityData = Pick<
  PublicProfile,
  | 'fullName'
  | 'photoUrl'
  | 'hasVerifiedBadge'
  | 'city'
  | 'memberSince'
  | 'ratingAvg'
  | 'ratingCount'
  | 'completedBookingsCount'
>;

export type ProfileIdentityProps = {
  profile: ProfileIdentityData;
  /** Id of the name heading, for the section's `aria-labelledby`. */
  nameId: string;
  /** `h1` on a page of its own (public profile), `h2` under a page title (`/me`). */
  nameAs?: 'h1' | 'h2';
  /** Replaces the plain avatar, e.g. with the editable photo on `/me`. */
  photo?: ReactNode;
  /** Extra rows under the stats, e.g. the social links. */
  children?: ReactNode;
};

/**
 * Photo, name with the verified badge, city, member since, rating and completed bookings
 * (design `ProfileMe` / `ProfilePublic`). Read-only; the page adds its own actions.
 */
export function ProfileIdentity({
  profile,
  nameId,
  nameAs: Name = 'h2',
  photo,
  children,
}: ProfileIdentityProps) {
  return (
    <>
      {photo ?? (
        <Avatar
          name={profile.fullName}
          src={profile.photoUrl}
          decorative
          className="size-24 text-4xl sm:size-28 sm:text-[44px]"
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col items-center gap-2 sm:items-start">
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <Name id={nameId} dir="auto" className="text-2xl leading-snug font-bold sm:text-[28px]">
            {profile.fullName}
          </Name>
          {profile.hasVerifiedBadge && <VerifiedBadge className="[&_svg]:size-6" />}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
          {profile.city && (
            <span className="inline-flex items-center gap-1.5">
              <ProfileIcon d={ICONS.city} />
              {profile.city}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <ProfileIcon d={ICONS.since} />
            عضو منذ {monthYear(profile.memberSince)}
          </span>
        </div>

        <div className="mt-0.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
          {profile.ratingCount > 0 ? (
            <span className="inline-flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-rating">
                <path d={ICONS.star} />
              </svg>
              <b dir="ltr" className="font-latin">
                {profile.ratingAvg.toFixed(1)}
              </b>
              <span className="text-muted-foreground">
                تقييم من <bdi className="font-latin">{profile.ratingCount}</bdi>
              </span>
            </span>
          ) : (
            <span className="text-muted-foreground">لا تقييمات بعد</span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <b dir="ltr" className="font-latin">
              {profile.completedBookingsCount}
            </b>
            <span className="text-muted-foreground">حجزاً مكتملاً</span>
          </span>
        </div>

        {children}
      </div>
    </>
  );
}
