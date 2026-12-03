import { z } from 'zod';
import { CategorySchema, type Category } from '../schemas/category.schema';

/**
 * Fake categories for MSW. Parsed with the schema so fixtures never drift from the contract.
 * Ids and names match the services mock, so a services filter by category finds real rows.
 */

const uuid = (n: number) => `ca000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const day = (daysAgo: number) => new Date(Date.UTC(2026, 10, 28 - daysAgo, 9)).toISOString();

type Seed = [
  n: number,
  nameAr: string,
  nameEn: string,
  icon: string | null,
  pricing: [baseRate: number, basePoints: number, minPoints: number, maxPoints: number],
  isActive: boolean,
  servicesCount: number,
];

const seeds: Seed[] = [
  [1, 'ترجمة', 'Translation', 'languages', [25, 100, 30, 300], true, 23],
  [2, 'تصميم', 'Design', 'palette', [30, 150, 50, 500], true, 41],
  [3, 'لغات', 'Languages', 'book', [20, 80, 20, 250], true, 52],
  [4, 'برمجة', 'Programming', 'code', [40, 200, 50, 800], true, 37],
  [5, 'تصوير', 'Photography', 'camera', [30, 150, 50, 400], true, 19],
  [6, 'مهني', 'Career', 'briefcase', [25, 60, 20, 200], true, 14],
  [7, 'موسيقى', 'Music', 'music', [25, 120, 30, 300], false, 8],
];

function category([n, nameAr, nameEn, icon, pricing, isActive, servicesCount]: Seed): Category {
  const [baseRate, basePoints, minPoints, maxPoints] = pricing;
  return {
    id: uuid(n),
    nameAr,
    nameEn,
    slug: nameEn.toLowerCase(),
    icon,
    isOther: false,
    sortOrder: n,
    baseRate,
    basePoints,
    minPoints,
    maxPoints,
    isActive,
    createdAt: day(120 - n),
    updatedAt: day(n * 3),
    servicesCount,
  };
}

/** «أخرى»: always last and always active (the contract refuses to deactivate it). */
const other: Category = {
  ...category([99, 'أخرى', 'Other', null, [20, 60, 10, 300], true, 64]),
  isOther: true,
  sortOrder: 99,
};

export const categoryFixtures: Category[] = z
  .array(CategorySchema)
  .parse([...seeds.map(category), other]);
