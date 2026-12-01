import {
  COMPLEXITY_LABELS,
  daysCount,
  durationLabel,
  SESSION_LEVEL_LABELS,
  SESSION_MODE_LABELS,
} from '../lib/serviceLabels';
import type { Service } from '../schemas/service.schema';
import { FactIcon, type FactIconName } from './FactIcon';

/** `label` is only set when the value alone would be ambiguous («مستوى المقدّم: مبتدئ»). */
type Fact = { icon: FactIconName; value: string; label?: string };

/** Only the fields of the service's type (sessions vs deliverables, see `ServiceCard`). */
function getFacts(service: Service): Fact[] {
  const facts: Fact[] = [];
  if (service.type === 'SESSION') {
    if (service.durationMinutes !== null) {
      facts.push({ icon: 'clock', value: durationLabel(service.durationMinutes) });
    }
    if (service.mode) {
      facts.push({ icon: 'mode', value: SESSION_MODE_LABELS[service.mode] });
    }
    if (service.level) {
      facts.push({
        icon: 'level',
        label: 'مستوى المقدّم',
        value: SESSION_LEVEL_LABELS[service.level],
      });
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

/** Compact pills: icon + value (with its label only where needed). Wraps on narrow screens. */
export function ServiceFacts({ service }: ServiceFactsProps) {
  const facts = getFacts(service);
  if (facts.length === 0) return null;

  return (
    <ul aria-label="تفاصيل الخدمة" className="flex flex-wrap justify-center gap-2.5">
      {facts.map((fact) => (
        <li
          key={fact.icon}
          className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-band/60 py-2 ps-4 pe-2"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <FactIcon name={fact.icon} className="size-5" />
          </span>
          <span className="text-sm">
            {fact.label && <span className="text-muted-foreground">{fact.label}: </span>}
            <span className="font-bold">{fact.value}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
