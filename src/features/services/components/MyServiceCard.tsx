import { useState } from 'react';
import { CategoryGlyph } from '@/features/categories';
import { toApiError } from '@/shared/api/client';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { DropdownMenu, type DropdownMenuItem } from '@/shared/components/ui/DropdownMenu';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { useToast } from '@/shared/hooks/useToast';
import { useChangeServiceStatus } from '../api/services.queries';
import { ServiceWizardDialog } from './ServiceWizardDialog';
import { categoryLabel, priceUnitLabel, SERVICE_TYPE_LABELS } from '../lib/serviceLabels';
import type { Service, ServiceStatus } from '../schemas/service.schema';

const MORE = 'M12 5h.01M12 12h.01M12 19h.01';

/** What each status change is called, and the toast after it. */
const ACTIONS: Record<Exclude<ServiceStatus, 'ARCHIVED'>, { label: string; done: string }> = {
  PAUSED: { label: 'إيقاف مؤقت', done: 'أُوقفت الخدمة مؤقتاً. لا تظهر في البحث حتى تفعّلها.' },
  ACTIVE: { label: 'تفعيل', done: 'فُعّلت الخدمة. تظهر الآن في البحث.' },
};

const ERRORS: Record<string, string> = {
  LIMIT_REACHED: 'وصلت إلى الحد الأقصى للخدمات النشطة. أوقف خدمة لتفعّل غيرها.',
  INVALID_STATE_TRANSITION: 'تغيّرت حالة الخدمة. حدّثنا القائمة، حاول مرة أخرى.',
};

export type MyServiceCardProps = {
  service: Service;
};

/**
 * One of my services in «خدماتي»: category, type, title, price and status, with «إيقاف مؤقت» /
 * «تفعيل» and «أرشفة الخدمة» (SRV-06, SRV-08: no delete, archiving is final), and «تعديل» (the
 * service wizard).
 */
export function MyServiceCard({ service }: MyServiceCardProps) {
  const toast = useToast();
  const changeStatus = useChangeServiceStatus();
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [editing, setEditing] = useState(false);
  const paused = service.status === 'PAUSED';

  const setStatus = async (status: ServiceStatus) => {
    try {
      await changeStatus.mutateAsync({ id: service.id, status });
      toast.success(status === 'ARCHIVED' ? 'أُرشفت الخدمة' : ACTIONS[status].done);
    } catch (cause) {
      const error = toApiError(cause);
      toast.error('لم تتغير حالة الخدمة', { description: ERRORS[error.code] ?? error.message });
      throw cause;
    }
  };

  const next = paused ? 'ACTIVE' : 'PAUSED';
  const items: DropdownMenuItem[] = [
    { kind: 'button', label: 'تعديل', onSelect: () => setEditing(true) },
    {
      kind: 'button',
      label: ACTIONS[next].label,
      onSelect: () => void setStatus(next).catch(() => {}),
    },
    { kind: 'separator' },
    {
      kind: 'button',
      label: 'أرشفة الخدمة',
      danger: true,
      onSelect: () => setConfirmArchive(true),
    },
  ];

  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border border-border bg-surface-raised p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
          <CategoryGlyph icon={service.category.icon} />
          <span className="truncate">{categoryLabel(service)}</span>
        </span>
        <div className="flex shrink-0 items-center gap-1.5">
          <StatusBadge variant={paused ? 'warning' : 'success'}>
            {paused ? 'موقوفة مؤقتاً' : 'نشطة'}
          </StatusBadge>
          <DropdownMenu
            label={`إجراءات خدمة ${service.title}`}
            triggerLabel={`إجراءات خدمة ${service.title}`}
            triggerClassName="size-9 rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
            menuClassName="w-48"
            trigger={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                strokeLinecap="round"
                aria-hidden="true"
                className="size-5"
              >
                <path d={MORE} />
              </svg>
            }
            items={items}
          />
        </div>
      </div>

      <h3 className="line-clamp-2 text-base leading-6 font-bold">{service.title}</h3>
      <p className="line-clamp-2 text-sm text-muted-foreground">{service.description}</p>

      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <PointsAmount value={service.pricePoints} className="font-bold" />
        <span className="text-muted-foreground">{priceUnitLabel(service)}</span>
        <span className="ms-auto rounded-md bg-muted px-2 py-0.5 text-xs">
          {SERVICE_TYPE_LABELS[service.type]}
        </span>
      </div>

      {editing && <ServiceWizardDialog service={service} onClose={() => setEditing(false)} />}

      <ConfirmDialog
        open={confirmArchive}
        onOpenChange={setConfirmArchive}
        risk="medium"
        iconTone="danger"
        confirmVariant="destructive"
        title={`أرشفة «${service.title}»؟`}
        description="لن تظهر في ملفك ولا في نتائج البحث، ولا يمكن تفعيلها من جديد. الحجوزات الجارية عليها لا تتأثر."
        confirmLabel="أرشفة الخدمة"
        pendingLabel="جارٍ الأرشفة…"
        isPending={changeStatus.isPending}
        onConfirm={() => setStatus('ARCHIVED')}
      />
    </article>
  );
}
