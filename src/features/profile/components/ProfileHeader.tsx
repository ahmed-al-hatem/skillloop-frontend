import { Link } from 'react-router';
import type { Me } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';
import { EditProfileButton } from './EditProfileButton';
import { MyProfileLinks } from './MyProfileLinks';
import { ProfileIcon } from './ProfileIcon';
import { ProfileIdentity } from './ProfileIdentity';
import { ProfilePhoto } from './ProfilePhoto';

const EYE = 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z';

export type ProfileHeaderProps = {
  user: Me;
};

/**
 * Identity card at the top of `/me` (design `ProfileMe`): the editable photo, the same identity
 * block as the public profile, my social links with their editor, «تعديل المعلومات» and
 * «كما يراه الآخرون».
 */
export function ProfileHeader({ user }: ProfileHeaderProps) {
  return (
    <section
      aria-labelledby="profile-name"
      className="flex flex-col items-center gap-5 rounded-[14px] border border-border bg-surface-raised p-5 text-center sm:flex-row sm:gap-6 sm:p-6 sm:text-start"
    >
      <ProfileIdentity profile={user} nameId="profile-name" photo={<ProfilePhoto user={user} />}>
        <MyProfileLinks />
      </ProfileIdentity>

      <div className="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto lg:flex-row">
        <EditProfileButton user={user} />
        <Link
          to={ROUTES.user(user.id)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-input bg-surface-raised px-4 text-sm font-semibold transition-colors hover:bg-accent"
        >
          <ProfileIcon d={EYE} />
          كما يراه الآخرون
        </Link>
      </div>
    </section>
  );
}
