import { Link } from 'react-router';
import type { Me } from '@/features/auth';
import { useWallet } from '@/features/wallet';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { ROUTES } from '@/shared/constants/routes';
import { EditProfileButton } from './EditProfileButton';
import { MyProfileLinks } from './MyProfileLinks';
import { ProfileIcon } from './ProfileIcon';
import { ProfileIdentity } from './ProfileIdentity';
import { ProfilePhoto } from './ProfilePhoto';

const PHONE =
  'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z';
const EYE = 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z';

export type ProfileHeaderProps = {
  user: Me;
};

/**
 * Identity card at the top of `/me` (design `ProfileMe`): the editable photo and the same identity
 * block as the public profile. The top-end corner holds my social links with their editor, then
 * the icon-only «تعديل المعلومات» and «كما يراه الآخرون».
 */
export function ProfileHeader({ user }: ProfileHeaderProps) {
  // Same `GET /wallet` as the site header, so a purchase or booking updates both together.
  const wallet = useWallet();

  return (
    <section
      aria-labelledby="profile-name"
      className="flex flex-col items-center gap-5 rounded-[14px] border border-border bg-surface-raised p-5 text-center sm:flex-row sm:flex-wrap sm:gap-6 sm:p-6 sm:text-start"
    >
      <ProfileIdentity
        profile={user}
        nameId="profile-name"
        photo={<ProfilePhoto user={user} />}
        contact={
          user.phone && (
            <span className="inline-flex items-center gap-1.5">
              <ProfileIcon d={PHONE} />
              <bdi dir="ltr" className="font-latin">
                {user.phone}
              </bdi>
            </span>
          )
        }
        stats={
          wallet.data && (
            <span className="inline-flex items-center gap-1.5">
              <PointsAmount value={wallet.data.pointsAvailable} className="font-bold" />
              <span className="text-muted-foreground">نقاطي</span>
            </span>
          )
        }
      />

      {/* Part of the flow, not absolute: when the row is too tight it drops under the name. */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:ms-auto sm:self-start">
        <MyProfileLinks />
        <span aria-hidden="true" className="mx-1 h-6 w-px bg-border" />
        <EditProfileButton user={user} />
        <Link
          to={ROUTES.user(user.id)}
          aria-label="كما يراه الآخرون"
          title="كما يراه الآخرون"
          className="flex size-11 items-center justify-center rounded-[14px] bg-band text-foreground transition-colors duration-micro hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none"
        >
          <ProfileIcon d={EYE} />
        </Link>
      </div>
    </section>
  );
}
