import type { PointPackage } from '@/features/wallet';
import { daysAgo } from './people';

/** Initial packages: Starter 150 = $15, Growth 300 = $25, Scale 600 = $45. */
const initial: PointPackage[] = [
  {
    id: 'a0c1e2f3-0001-4b5c-9d6e-7f8a9b0c1d2e',
    code: 'STARTER',
    nameAr: 'باقة البداية',
    nameEn: 'Starter',
    points: 150,
    priceCents: 1500,
    currency: 'USD',
    sortOrder: 1,
  },
  {
    id: 'a0c1e2f3-0002-4b5c-9d6e-7f8a9b0c1d2e',
    code: 'GROWTH',
    nameAr: 'باقة النمو',
    nameEn: 'Growth',
    points: 300,
    priceCents: 2500,
    currency: 'USD',
    sortOrder: 2,
  },
  {
    id: 'a0c1e2f3-0003-4b5c-9d6e-7f8a9b0c1d2e',
    code: 'SCALE',
    nameAr: 'باقة التوسّع',
    nameEn: 'Scale',
    points: 600,
    priceCents: 4500,
    currency: 'USD',
    sortOrder: 3,
  },
];

const createdAt = daysAgo(180);
export const pointPackages = initial.map((item) => ({
  ...item,
  isActive: true,
  createdAt,
  updatedAt: createdAt,
}));
