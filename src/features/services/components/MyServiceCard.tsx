import { useState } from 'react';
import { CategoryGlyph } from '@/features/categories';
import { toApiError } from '@/shared/api/client';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { DropdownMenu, type DropdownMenuItem } from '@/shared/components/ui/DropdownMenu';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { cn } from '@/shared/lib/cn';
import { useToast } from '@/shared/hooks/useToast';
import { useChangeServiceStatus } from '../api/services.queries';
import { ServiceWizardDialog } from './ServiceWizardDialog';
import { categoryLabel, priceUnitLabel, SERVICE_TYPE_LABELS } from '../lib/serviceLabels';
import type { Service, ServiceStatus } from '../schemas/service.schema';

const MORE = 'M12 5h.01M12 12h.01M12 19h.01';
const EYE_OFF =
  'M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.1A9.8 9.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.3-1';
const PENCIL = 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z';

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
  // A paused service is greyed out; its actions stay at full strength so it can be reactivated.
  const dim = paused ? 'opacity-55' : undefined;

  const setStatus = async (status: ServiceStatus, isUndo = false) => {
    // Captured now, so undo still restores the right status after the card re-renders.
    const previous = service.status;
    try {
      await changeStatus.mutateAsync({ id: service.id, status });
    } catch (cause) {
      const error = toApiError(cause);
      toast.error('لم تتغير حالة الخدمة', { description: ERRORS[error.code] ?? error.message });
      throw cause;
    }
    if (status === 'ARCHIVED') {
      toast.success('أُرشفت الخدمة');
    } else if (isUndo) {
      toast.success('أُعيدت الخدمة كما كانت');
    } else {
      toast.success(ACTIONS[status].done, {
        action: { label: 'تراجع', onClick: () => void setStatus(previous, true).catch(() => {}) },
      });
    }
  };

  const next = paused ? 'ACTIVE' : 'PAUSED';
  const items: DropdownMenuItem[] = [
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
    <article
      className={cn(
        'flex h-full flex-col gap-4 rounded-[20px] border border-border-subtle p-5',
        paused ? 'bg-muted/60' : 'bg-surface-raised shadow-service',
      )}
    >
      <div className={cn('flex items-center justify-between gap-2 text-sm', dim)}>
        <span className="flex min-w-0 items-center gap-1.5 font-semibold text-muted-foreground">
          <CategoryGlyph icon={service.category.icon} />
          <span className="truncate">{categoryLabel(service)}</span>
        </span>
        <span className="shrink-0 rounded-[9px] bg-band px-2.5 py-1 text-xs leading-5">
          {SERVICE_TYPE_LABELS[service.type]}
        </span>
      </div>

      <div className={cn('flex flex-col gap-2', dim)}>
        <h3 className="line-clamp-2 text-lg leading-7 font-bold" title={service.title}>
          {service.title}
        </h3>
        <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
          {service.description}
        </p>
      </div>

      {paused && (
        <p className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            aria-hidden="true"
            className="size-3.5"
          >
            <path d={EYE_OFF} />
          </svg>
          مخفية عن الباحثين. فعّلها لتستقبل حجوزات
        </p>
      )}

      <div
        className={cn(
          'flex items-center justify-between gap-3 border-t border-border-subtle pt-4',
          !paused && 'mt-auto',
        )}
      >
        <div className={cn('flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm', dim)}>
          <PointsAmount value={service.pricePoints} className="text-base font-bold" />
          <span className="text-muted-foreground">{priceUnitLabel(service)}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label={`تعديل خدمة ${service.title}`}
            title="تعديل"
            className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="size-4.5"
            >
              <path d={PENCIL} />
            </svg>
          </button>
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
