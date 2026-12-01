import { Link } from 'react-router';
import type { Me } from '@/features/auth';
import { Avatar } from '@/shared/components/ui/Avatar';
import { VerifiedBadge } from '@/shared/components/ui/VerifiedBadge';
import { ROUTES } from '@/shared/constants/routes';
import { EditProfileButton } from './EditProfileButton';
import { ProfileIcon } from './ProfileIcon';

const ICONS = {
  city: 'M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  since: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z',
};

/** "نوفمبر 2026", Latin digits like the rest of the UI. */
const monthYear = (iso: string) =>
  new Intl.DateTimeFormat('ar-u-nu-latn', { month: 'long', year: 'numeric' }).format(new Date(iso));

export type ProfileHeaderProps = {
  user: Me;
};

/**
 * Identity card at the top of `/me` (design `ProfileMe`): photo, name with the verified badge,
 * city, member since, rating and completed bookings, with «تعديل المعلومات». The photo and the
 * social links come with their own items.
 */
export function ProfileHeader({ user }: ProfileHeaderProps) {
  return (
    <section
      aria-labelledby="profile-name"
      className="flex flex-col items-center gap-5 rounded-[14px] border border-border bg-surface-raised p-5 text-center sm:flex-row sm:gap-6 sm:p-6 sm:text-start"
    >
      <Avatar
        name={user.fullName}
        src={user.photoUrl}
        decorative
        className="size-24 text-4xl sm:size-28 sm:text-[44px]"
      />

      <div className="flex min-w-0 flex-1 flex-col items-center gap-2 sm:items-start">
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <h2
            id="profile-name"
            dir="auto"
            className="text-2xl leading-snug font-bold sm:text-[28px]"
          >
            {user.fullName}
          </h2>
          {user.hasVerifiedBadge && <VerifiedBadge className="[&_svg]:size-6" />}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
          {user.city && (
            <span className="inline-flex items-center gap-1.5">
              <ProfileIcon d={ICONS.city} />
              {user.city}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <ProfileIcon d={ICONS.since} />
            عضو منذ {monthYear(user.memberSince)}
          </span>
        </div>

        <div className="mt-0.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
          {user.ratingCount > 0 ? (
            <span className="inline-flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-rating">
                <path d={ICONS.star} />
              </svg>
              <b dir="ltr" className="font-latin">
                {user.ratingAvg.toFixed(1)}
              </b>
              <span className="text-muted-foreground">
                تقييم من <bdi className="font-latin">{user.ratingCount}</bdi>
              </span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-border">
                <path d={ICONS.star} />
              </svg>
              لا تقييمات بعد
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <b dir="ltr" className="font-latin">
              {user.completedBookingsCount}
            </b>
            <span className="text-muted-foreground">حجزاً مكتملاً</span>
          </span>
        </div>
      </div>

      <div className="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto lg:flex-row">
        <EditProfileButton user={user} />
        <Link
          to={ROUTES.user(user.id)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-input bg-surface-raised px-4 text-sm font-semibold transition-colors hover:bg-accent"
        >
          <ProfileIcon d={ICONS.eye} />
          كما يراه الآخرون
        </Link>
      </div>
    </section>
  );
}
