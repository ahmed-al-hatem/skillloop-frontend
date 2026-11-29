import type { Category } from '@/features/categories';
import type { UserSummary } from '@/shared/schemas/user-summary.schema';
import type { ServiceCard } from '../schemas/service.schema';
import adnanPhoto from './assets/provider-adnan.webp';
import linazPhoto from './assets/provider-linaz.webp';
import mohammadPhoto from './assets/provider-mohammad.webp';

/** The API sends absolute photo URLs; Vite gives a path, so make it absolute. */
const absolute = (path: string) => new URL(path, window.location.origin).href;

// Same ids as the categories mock, so `?categoryId=` filters match.
const category = (n: number, nameAr: string, nameEn: string, icon: string): Category => ({
  id: `6b1f0c2e-1a4d-4c8e-9f10-00000000000${n}`,
  nameAr,
  nameEn,
  icon,
  isOther: false,
  sortOrder: n,
});
const design = category(1, 'التصميم والهوية البصرية', 'Design & Branding', 'design');
const languages = category(2, 'اللغات والتواصل', 'Languages & Communication', 'languages');
const music = category(3, 'موسيقى', 'Music', 'music');
const programming = category(4, 'البرمجة والتقنية', 'Programming & Tech', 'programming');
const business = category(
  5,
  'الأعمال والمهارات العملية',
  'Business & Practical Skills',
  'business',
);

const provider = (
  n: number,
  fullName: string,
  photoUrl: string | null,
  ratingAvg: number,
  ratingCount: number,
): UserSummary => ({
  id: `9a7c3e10-52b4-4f6a-8d21-00000000000${n}`,
  fullName,
  photoUrl,
  ratingAvg,
  ratingCount,
});
const adnan = provider(1, 'عدنان يبرودي', absolute(adnanPhoto), 4.9, 31);
const mohammad = provider(2, 'محمد حبش', absolute(mohammadPhoto), 4.8, 27);
const linaz = provider(3, 'ليناز آرت', absolute(linazPhoto), 4.7, 19);
const reem = provider(4, 'ريم خليل', null, 4.5, 12);
const samer = provider(5, 'سامر حداد', null, 4.2, 6);

type Extra = Partial<ServiceCard> &
  Pick<ServiceCard, 'title' | 'category' | 'provider' | 'pricePoints'>;

const session = (n: number, extra: Extra): ServiceCard => ({
  id: `c41d8a2f-7e3b-4b9c-a015-00000000000${n}`,
  type: 'SESSION',
  customCategoryName: null,
  durationMinutes: 60,
  level: 'INTERMEDIATE',
  mode: 'ONLINE',
  deliveryDays: null,
  complexity: null,
  ratingAvg: extra.provider.ratingAvg,
  ratingCount: extra.provider.ratingCount,
  completedCount: extra.provider.ratingCount + 3,
  ...extra,
});

const deliverable = (n: number, extra: Extra): ServiceCard => ({
  ...session(n, extra),
  type: 'DELIVERABLE',
  durationMinutes: null,
  level: null,
  mode: null,
  deliveryDays: 5,
  complexity: 'MEDIUM',
  ...extra,
});

/** Fake active services, shaped like `ServiceCard` in openapi.yaml. */
export const mockServices: ServiceCard[] = [
  session(1, {
    title: 'أساسيات استخدام ال AI',
    category: programming,
    provider: adnan,
    pricePoints: 40,
  }),
  session(2, {
    title: 'التسويق عبر السوشال ميديا',
    category: business,
    provider: mohammad,
    pricePoints: 35,
  }),
  deliverable(3, { title: 'الرسم الهندسي', category: design, provider: linaz, pricePoints: 60 }),
  session(4, {
    title: 'محادثة إنجليزي للمبتدئين',
    category: languages,
    provider: reem,
    pricePoints: 25,
    level: 'BEGINNER',
  }),
  session(5, {
    title: 'عزف العود للمبتدئين',
    category: music,
    provider: samer,
    pricePoints: 30,
    mode: 'BOTH',
  }),
  deliverable(6, {
    title: 'تصميم شعار وهوية بسيطة',
    category: design,
    provider: linaz,
    pricePoints: 75,
  }),
  session(7, {
    title: 'مقدمة في بايثون',
    category: programming,
    provider: adnan,
    pricePoints: 45,
    level: 'EXPERT',
    durationMinutes: 90,
  }),
];
