import { ProfileIcon } from './ProfileIcon';

const CALENDAR = 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4';

/** «نوفمبر 2026», Latin digits like the rest of the UI. */
const monthYear = (iso: string) =>
  new Intl.DateTimeFormat('ar-u-nu-latn', { month: 'long', year: 'numeric' }).format(new Date(iso));

export type MemberSinceProps = {
  /** `memberSince` (sign-up date, SRS 5.5). */
  value: string;
};

/** «عضو منذ نوفمبر 2026» on the public profile (PROF-06). Hidden on `/me` by design (#242). */
export function MemberSince({ value }: MemberSinceProps) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <ProfileIcon d={CALENDAR} />
      عضو منذ <time dateTime={value}>{monthYear(value)}</time>
    </span>
  );
}
