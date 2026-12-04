import type { ReactNode } from 'react';
import { groupByDate } from '../lib/transactionTypes';

export type DateGroupedListProps<T extends { id: string; createdAt: string }> = {
  /** Accessible name of the whole list, e.g. «دفعاتي». */
  label: string;
  /** Newest first, as the API sends them. */
  items: T[];
  renderItem: (item: T) => ReactNode;
};

/** Rows under date pills («هذا الأسبوع», «الأسبوع الماضي», then the month), as in «سجل الحركات». */
export function DateGroupedList<T extends { id: string; createdAt: string }>({
  label,
  items,
  renderItem,
}: DateGroupedListProps<T>) {
  return (
    <div aria-label={label} role="group" className="flex flex-col gap-4">
      {groupByDate(items).map((group) => (
        <section key={group.label} aria-label={group.label} className="flex flex-col gap-1.5">
          <h4 className="self-start rounded-full bg-accent px-3.5 py-1 text-[13px] font-extrabold text-primary">
            {group.label}
          </h4>
          <ul className="flex flex-col gap-1">{group.items.map(renderItem)}</ul>
        </section>
      ))}
    </div>
  );
}
