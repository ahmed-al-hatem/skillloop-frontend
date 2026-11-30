import {
  COMPLEXITY_LABELS,
  daysCount,
  durationLabel,
  SESSION_LEVEL_LABELS,
  SESSION_MODE_LABELS,
} from '../lib/serviceLabels';
import type { Service } from '../schemas/service.schema';
import { FactIcon, type FactIconName } from './FactIcon';

type Fact = { icon: FactIconName; label: string; value: string };

/** Only the fields of the service's type (sessions vs deliverables, see `ServiceCard`). */
function getFacts(service: Service): Fact[] {
  const facts: Fact[] = [];
  if (service.type === 'SESSION') {
    if (service.durationMinutes !== null) {
      facts.push({
        icon: 'clock',
        label: 'مدة الجلسة',
        value: durationLabel(service.durationMinutes),
      });
    }
    if (service.level) {
      facts.push({
        icon: 'level',
        label: 'مستوى المقدّم',
        value: SESSION_LEVEL_LABELS[service.level],
      });
    }
    if (service.mode) {
      facts.push({ icon: 'mode', label: 'طريقة الجلسة', value: SESSION_MODE_LABELS[service.mode] });
    }
    return facts;
  }
  if (service.deliveryDays !== null) {
    facts.push({ icon: 'calendar', label: 'مدة التسليم', value: daysCount(service.deliveryDays) });
  }
  if (service.complexity) {
    facts.push({ icon: 'size', label: 'حجم العمل', value: COMPLEXITY_LABELS[service.complexity] });
  }
  return facts;
}

export type ServiceFactsProps = {
  service: Service;
};

export function ServiceFacts({ service }: ServiceFactsProps) {
  const facts = getFacts(service);
  if (facts.length === 0) return null;

  return (
    <dl className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:grid-cols-3">
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-band/60 p-3"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <FactIcon name={fact.icon} className="size-5" />
          </span>
          <div className="flex min-w-0 flex-col">
            <dt className="text-xs text-muted-foreground">{fact.label}</dt>
            <dd className="truncate text-sm font-bold">{fact.value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
