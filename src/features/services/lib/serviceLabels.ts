import type { SelectOption } from '@/shared/components/ui/Select';
import { formatNumber } from '@/shared/lib/format';
import type {
  Complexity,
  ServiceCard,
  ServiceSort,
  ServiceType,
  SessionLevel,
  SessionMode,
} from '../schemas/service.schema';

/** Display text for the API enums. The API sends codes; wording lives only here. */
export const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  SESSION: 'جلسة مباشرة',
  DELIVERABLE: 'عمل يُسلَّم',
};

/** Plural labels for the type filter. */
export const SERVICE_TYPE_FILTER_LABELS: Record<ServiceType, string> = {
  SESSION: 'جلسات مباشرة',
  DELIVERABLE: 'أعمال تُسلَّم',
};

export const SESSION_LEVEL_LABELS: Record<SessionLevel, string> = {
  BEGINNER: 'مبتدئ',
  INTERMEDIATE: 'متوسط',
  EXPERT: 'خبير',
};

export const SESSION_MODE_LABELS: Record<SessionMode, string> = {
  ONLINE: 'أونلاين',
  IN_PERSON: 'حضوري',
  BOTH: 'أونلاين أو حضوري',
};

export const COMPLEXITY_LABELS: Record<Complexity, string> = {
  SIMPLE: 'بسيط',
  MEDIUM: 'متوسط',
  COMPLEX: 'كبير',
};

export const SORT_OPTIONS: readonly SelectOption<ServiceSort>[] = [
  { value: 'rating', label: 'الأعلى تقييماً' },
  { value: 'newest', label: 'الأحدث' },
  { value: 'price_asc', label: 'الأقل نقاطاً' },
  { value: 'price_desc', label: 'الأعلى نقاطاً' },
];

type PluralForms = {
  one: string;
  two: string;
  /** 3–10, with `{n}`. */
  few: string;
  /** 11–99, with `{n}`. */
  many: string;
  /** 100, 1000…, with `{n}`. */
  other: string;
};

const arabicPlural = new Intl.PluralRules('ar');

/** Arabic count + noun with the right plural form: 1 تقييم واحد · 2 تقييمان · 5 تقييمات · 40 تقييماً. */
export function pluralize(n: number, forms: PluralForms) {
  const rule = arabicPlural.select(n);
  const form =
    rule === 'one' || rule === 'two' || rule === 'few' || rule === 'many' ? rule : 'other';
  return forms[form].replace('{n}', formatNumber(n));
}

export const reviewsCount = (n: number) =>
  pluralize(n, {
    one: 'تقييم واحد',
    two: 'تقييمان',
    few: '{n} تقييمات',
    many: '{n} تقييماً',
    other: '{n} تقييم',
  });

export const servicesCount = (n: number) =>
  pluralize(n, {
    one: 'خدمة واحدة',
    two: 'خدمتان',
    few: '{n} خدمات',
    many: '{n} خدمة',
    other: '{n} خدمة',
  });

/** «خدماتي» header: the server sets the limit (`LIMIT_REACHED`), so no "/ 10" here (plan §2.1 #2). */
export const activeServicesCount = (n: number) =>
  pluralize(n, {
    one: 'خدمة نشطة واحدة',
    two: 'خدمتان نشطتان',
    few: '{n} خدمات نشطة',
    many: '{n} خدمة نشطة',
    other: '{n} خدمة نشطة',
  });

export const completedCount = (n: number) =>
  pluralize(n, {
    one: 'تمّ تنفيذها مرة واحدة',
    two: 'تمّ تنفيذها مرتين',
    few: 'تمّ تنفيذها {n} مرات',
    many: 'تمّ تنفيذها {n} مرة',
    other: 'تمّ تنفيذها {n} مرة',
  });

export const daysCount = (n: number) =>
  pluralize(n, {
    one: 'يوم واحد',
    two: 'يومان',
    few: '{n} أيام',
    many: '{n} يوماً',
    other: '{n} يوم',
  });

/** "60 دقيقة" / "ساعتان" for session lengths (60 or 120 in v1). */
export function durationLabel(minutes: number) {
  if (minutes === 60) return 'ساعة واحدة';
  if (minutes === 120) return 'ساعتان';
  return `${formatNumber(minutes)} دقيقة`;
}

/** The short line under the price on a card: what one booking gets you. */
export function priceUnitLabel(
  service: Pick<ServiceCard, 'type' | 'durationMinutes' | 'deliveryDays'>,
) {
  if (service.type === 'SESSION' && service.durationMinutes) {
    return `جلسة · ${durationLabel(service.durationMinutes)}`;
  }
  if (service.type === 'DELIVERABLE' && service.deliveryDays) {
    return `تسليم خلال ${daysCount(service.deliveryDays)}`;
  }
  return SERVICE_TYPE_LABELS[service.type];
}

/** Category name to show: the member's own name for services under "Other". */
export function categoryLabel(service: Pick<ServiceCard, 'category' | 'customCategoryName'>) {
  return service.category.isOther && service.customCategoryName
    ? service.customCategoryName
    : service.category.nameAr;
}

/** Rating as the API sends it, one decimal: 4.8. */
export const formatRating = (value: number) =>
  new Intl.NumberFormat('ar-u-nu-latn', {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  }).format(value);
