import { useState, type ReactNode } from 'react';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import type { Me } from '@/features/auth';
import { cn } from '@/shared/lib/cn';
import { ChangePasswordDialog } from './ChangePasswordDialog';
import { EditProfileDrawer } from './EditProfileDrawer';
import { ProfileIcon } from './ProfileIcon';

const ICONS = {
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  phone:
    'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
};
const textButton = 'text-sm font-semibold text-primary hover:underline';

export type AccountCardProps = {
  user: Me;
};

/**
 * «الحساب · لا يظهر لأحد غيرك» (design `ProfileMe`): email (with «غير مفعّل»), phone (or a
 * shortcut to add it), and «تغيير كلمة المرور» — or «تسجّل الدخول بحساب Google» for members
 * without a password.
 */
export function AccountCard({ user }: AccountCardProps) {
  const [dialog, setDialog] = useState<'password' | 'phone' | null>(null);

  const row = (icon: string, label: string, value: ReactNode) => (
    <div className="flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <ProfileIcon d={icon} />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="flex min-w-0 flex-wrap items-center gap-2 text-sm">{value}</dd>
      </div>
    </div>
  );

  return (
    <section
      aria-labelledby="account-title"
      className="flex flex-col gap-4 rounded-[14px] border border-border bg-surface-raised p-5"
    >
      <h2 id="account-title" className="text-base font-bold">
        الحساب{' '}
        <span className="text-sm font-normal text-muted-foreground">· لا يظهر لأحد غيرك</span>
      </h2>
      <dl className="flex flex-col gap-4">
        {row(
          ICONS.mail,
          'البريد الإلكتروني',
          <>
            <span dir="ltr" className="truncate font-latin">
              {user.email}
            </span>
            {!user.emailVerified && (
              <StatusBadge variant="action" icon="mail">
                غير مفعّل
              </StatusBadge>
            )}
          </>,
        )}
        {row(
          ICONS.phone,
          'رقم الهاتف',
          user.phone ? (
            <span dir="ltr" className="font-latin">
              {user.phone}
            </span>
          ) : (
            <>
              <span className="text-muted-foreground">لم تضفه بعد</span>
              <button type="button" onClick={() => setDialog('phone')} className={textButton}>
                أضف
              </button>
            </>
          ),
        )}
        {row(
          ICONS.lock,
          'كلمة المرور',
          user.hasPassword ? (
            <button
              type="button"
              onClick={() => setDialog('password')}
              className={cn(textButton, 'text-start')}
            >
              تغيير كلمة المرور
            </button>
          ) : (
            <span className="text-muted-foreground">تسجّل الدخول بحساب Google.</span>
          ),
        )}
      </dl>

      {dialog === 'password' && <ChangePasswordDialog onClose={() => setDialog(null)} />}
      {dialog === 'phone' && (
        <EditProfileDrawer user={user} open onOpenChange={(open) => !open && setDialog(null)} />
      )}
    </section>
  );
}
