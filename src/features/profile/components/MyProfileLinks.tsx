import { useMyLinks } from '../api/profile.queries';
import { ProfileLinks } from './ProfileLinks';
import { SocialLinksEditor } from './SocialLinksEditor';

/** My links on `/me` (`GET /me/links`), followed by the «إدارة روابط التواصل» button. */
export function MyProfileLinks() {
  const { data } = useMyLinks();
  return <ProfileLinks links={data ?? []} trailing={<SocialLinksEditor />} />;
}
