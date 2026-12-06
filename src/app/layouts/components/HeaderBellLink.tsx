import { NavLink } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import bellUrl from '../assets/bell.svg';
import unreadBellUrl from '../assets/bell_n.svg';
import { headerIconButtonClass } from './headerStyles';

export type HeaderBellLinkProps = {
  hasUnread: boolean;
  onNavigate: () => void;
};

/** Link to the notifications page. On that page the bell stays tinted, like the current tab. */
export function HeaderBellLink({ hasUnread, onNavigate }: HeaderBellLinkProps) {
  return (
    <NavLink
      to={ROUTES.notifications}
      onClick={onNavigate}
      aria-label={hasUnread ? 'الإشعارات، توجد إشعارات غير مقروءة' : 'الإشعارات'}
      className={({ isActive }) => cn(headerIconButtonClass, isActive && 'bg-accent')}
    >
      <img
        src={hasUnread ? unreadBellUrl : bellUrl}
        width={24}
        height={24}
        alt=""
        className="size-6"
      />
    </NavLink>
  );
}
