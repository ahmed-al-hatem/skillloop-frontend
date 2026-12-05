import type { UserSummary } from '@/shared/schemas/user-summary.schema';

import man01Photo from './assets/people/man-01.avif?no-inline';
import man02Photo from './assets/people/man-02.avif?no-inline';
import man03Photo from './assets/people/man-03.avif?no-inline';
import man04Photo from './assets/people/man-04.avif?no-inline';
import man05Photo from './assets/people/man-05.avif?no-inline';
import man06Photo from './assets/people/man-06.avif?no-inline';
import man07Photo from './assets/people/man-07.avif?no-inline';
import man08Photo from './assets/people/man-08.avif?no-inline';
import man10Photo from './assets/people/man-10.avif?no-inline';
import man11Photo from './assets/people/man-11.avif?no-inline';
import man12Photo from './assets/people/man-12.avif?no-inline';
import man13Photo from './assets/people/man-13.avif?no-inline';
import man14Photo from './assets/people/man-14.avif?no-inline';
import man15Photo from './assets/people/man-15.avif?no-inline';
import man16Photo from './assets/people/man-16.avif?no-inline';
import man17Photo from './assets/people/man-17.avif?no-inline';
import woman01Photo from './assets/people/woman-01.avif?no-inline';
import woman02Photo from './assets/people/woman-02.avif?no-inline';
import woman03Photo from './assets/people/woman-03.avif?no-inline';
import woman04Photo from './assets/people/woman-04.avif?no-inline';
import woman05Photo from './assets/people/woman-05.avif?no-inline';
import woman06Photo from './assets/people/woman-06.avif?no-inline';
import woman07Photo from './assets/people/woman-07.avif?no-inline';
import woman08Photo from './assets/people/woman-08.avif?no-inline';

export const MOCK_HOUR = 3_600_000;
export const MOCK_DAY = 24 * MOCK_HOUR;
const now = Date.now();
export const daysAgo = (days: number) => new Date(now - days * MOCK_DAY).toISOString();

const absolute = (path: string) =>
  new URL(path, globalThis.location?.origin ?? 'http://localhost').href;

const providerId = (n: number) => `9a7c3e10-52b4-4f6a-8d21-${String(n).padStart(12, '0')}`;
const legacyMemberId = (n: number) => `5e000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const platforms = {
  LinkedIn: 'https://www.linkedin.com/in/',
  GitHub: 'https://github.com/',
  Behance: 'https://www.behance.net/',
  Instagram: 'https://www.instagram.com/',
  Portfolio: 'https://portfolio.example/',
  SoundCloud: 'https://soundcloud.com/',
};

type LinkPlatform = keyof typeof platforms;
type MemberDetails = {
  email?: string;
  phone?: string | null;
  suspended?: boolean;
  emailVerified?: boolean;
  admin?: boolean;
  points?: number;
};

function person(
  id: string,
  fullName: string,
  city: string,
  bio: string,
  photoUrl: string | null,
  [ratingAvg, ratingCount, joinedDaysAgo, hasVerifiedBadge = false]: [
    number,
    number,
    number,
    boolean?,
  ],
  handle: string,
  links: LinkPlatform[],
  details: MemberDetails = {},
) {
  return {
    id,
    fullName,
    city,
    bio,
    photoUrl,
    ratingAvg,
    ratingCount,
    hasVerifiedBadge,
    joinedAt: daysAgo(joinedDaysAgo),
    email: details.email ?? `${handle}@skillloop.test`,
    phone: details.phone ?? null,
    suspended: details.suspended ?? false,
    emailVerified: details.emailVerified ?? true,
    admin: details.admin ?? false,
    points: details.points ?? 150,
    links: links.map((name, i) => ({
      id: `${id.slice(0, 8)}-${String(1 + i).padStart(4, '0')}-${id.slice(14)}`,
      name,
      url: platforms[name] + handle,
    })),
  };
}

export const people = {
  laith: person(
    providerId(1),
    'ليث الشامي',
    'عمّان',
    'أحلّل البيانات ببايثون وأدرّب أصحاب المشاريع على استخدام الذكاء الاصطناعي في خدمة العملاء.',
    absolute(man06Photo),
    [4.9, 52, 175, true],
    'laith-alshami-data',
    ['LinkedIn', 'GitHub'],
  ),
  nader: person(
    providerId(2),
    'نادر زيدان',
    'بيروت',
    'أخطّط محتوى المتاجر المستقلة وأدير حملاتها المموّلة بميزانيات صغيرة.',
    absolute(man13Photo),
    [4.8, 37, 166],
    'nader-zeidan-media',
    ['LinkedIn', 'Instagram'],
  ),
  mariam: person(
    providerId(3),
    'مريم النجار',
    'طرطوس',
    'أعمل في التصميم الداخلي وأرسم مخططات للشقق قبل التجديد، وأصمّم شعارات للمحال الصغيرة.',
    absolute(woman07Photo),
    [4.7, 34, 181, true],
    'mariam-alnajjar-design',
    ['Behance', 'Instagram', 'Portfolio'],
    { phone: '+963944015833' },
  ),
  reem: person(
    providerId(4),
    'ريم خليل',
    'اللاذقية',
    'أدرّس المحادثة الإنجليزية للكبار وأحضّر تمارين من مواقف السفر والعمل.',
    absolute(woman08Photo),
    [4.5, 12, 151],
    'reem-khalil',
    ['LinkedIn'],
    { phone: '+963944016502' },
  ),
  samer: person(
    providerId(5),
    'سامر الدروبي',
    'دمشق',
    'أعزف العود منذ أكثر من ثلاثين سنة وأدرّس المقامات والإيقاع في دمشق.',
    absolute(man12Photo),
    [4.2, 9, 164],
    'samer-al-droubi',
    ['SoundCloud', 'Instagram'],
    { phone: '+963944011235' },
  ),
  sara: person(
    providerId(6),
    'سارة العتيبي',
    'الرياض',
    'مصمّمة منتجات رقمية أراجع واجهات عربية وأساعد الفرق على عرض أفكارها بوضوح.',
    absolute(woman01Photo),
    [4.8, 49, 169, true],
    'sara-alotaibi',
    ['Behance', 'LinkedIn'],
  ),
  ziad: person(
    providerId(7),
    'زياد كمال',
    'بيروت',
    'مصمّم بصري أعمل مع المقاهي والمشاريع الثقافية على محتوى شبكات التواصل.',
    absolute(man14Photo),
    [4.6, 15, 159],
    'ziad-kamal',
    ['Behance', 'Instagram'],
  ),
  ahmad: person(
    providerId(8),
    'أحمد الشمري',
    'بغداد',
    'مطوّر واجهات أعمل بـ React وLaravel، وأحب مراجعة الكود مع المطورين الجدد.',
    absolute(man17Photo),
    [4.6, 22, 172],
    'ahmad-alshammari-dev',
    ['GitHub', 'LinkedIn'],
  ),
  noura: person(
    providerId(9),
    'نورة القحطاني',
    'دبي',
    'مدرّبة سورية مقيمة في دبي. أدرّس التحضير لـ IELTS وأترجم مواد تقنية للفرق الصغيرة.',
    absolute(woman04Photo),
    [4.9, 25, 155, true],
    'noura-alqahtani',
    ['LinkedIn', 'Portfolio'],
  ),
  mona: person(
    providerId(10),
    'منى الحلاق',
    'حلب',
    'أطبخ وصفات حلبية تعلّمتها من والدتي وأدرّس المعجنات والوجبات اليومية من مطبخي.',
    absolute(woman02Photo),
    [4.6, 14, 162],
    'mona-alhallaq',
    ['Instagram'],
  ),
  khaled: person(
    providerId(11),
    'خالد المصري',
    'حماة',
    'محاسب ومستشار للمشاريع العائلية. أدرّس Excel وأساعد أصحاب المتاجر على قراءة التدفق النقدي.',
    absolute(man02Photo),
    [4.4, 11, 166],
    'khaled-almasri-finance',
    ['LinkedIn'],
  ),
  yousef: person(
    providerId(12),
    'يوسف الحربي',
    'القاهرة',
    'معلّق صوتي ومحرر بودكاست. أسجّل مواد تعليمية وإعلانات من استوديو منزلي في القاهرة.',
    absolute(man01Photo),
    [4.5, 12, 151],
    'yousef-alharbi-audio',
    ['SoundCloud', 'Portfolio'],
    { phone: '+201015831264' },
  ),
  dana: person(
    providerId(13),
    'دانا سمير',
    'طرطوس',
    'طالبة فنون أمارس خط الرقعة وأرسم بطاقات وأغلفة يدوية.',
    null,
    [0, 0, 29],
    'dana-samir-lettering',
    ['Instagram'],
  ),
  member: person(
    '3f6c2a9e-8b1d-4c7a-9e2f-1a2b3c4d5e6f',
    'سامر حداد',
    'عمّان',
    'مصمّم جرافيك من عمّان أعمل على الشعارات والهويات البصرية وأدرّس Figma.',
    absolute(man08Photo),
    [4.9, 12, 177, true],
    'samer-haddad-design',
    ['LinkedIn', 'Behance', 'Portfolio'],
    { email: 'member@skillloop.test', phone: '+962791234567' },
  ),
  admin: person(
    '0b8e4a52-3c1d-4f6a-9e7b-2d5c8a1f4e30',
    'ليلى منصور',
    'عمّان',
    'أدير مجتمع سكيل لوب وأعمل في التصميم الداخلي للمساحات السكنية.',
    absolute(woman03Photo),
    [0, 0, 182],
    'layla-mansour-interiors',
    ['Portfolio'],
    { email: 'admin@skillloop.test', phone: '+962791234567', admin: true, points: 0 },
  ),
  suspended: person(
    '9a1d7c3e-5b2f-4e8a-8c6d-4f3e2a1b0c9d',
    'رهف بدر',
    'إدلب',
    'أحرّر مقاطع قصيرة للمشاريع المنزلية وأرتّب أرشيف الصور والفيديو.',
    null,
    [4.2, 3, 141],
    'rahaf-badr-edits',
    ['Instagram'],
    { email: 'suspended@skillloop.test', phone: '+962791234567', suspended: true, points: 10 },
  ),
  unverified: person(
    '5c2e8f1a-7d4b-4a9e-b3c6-8e1f2a3b4c5d',
    'نور السالم',
    'درعا',
    'طالبة هندسة أنضمّ للمجتمع لأتدرّب على الإنكليزية وأتعلّم التصوير.',
    null,
    [0, 0, 13],
    'nour-alsalem',
    [],
    { email: 'unverified@skillloop.test', phone: '+962781112233', emailVerified: false, points: 0 },
  ),
  google: person(
    '7e4a1b9c-2d6f-4c8e-a5b7-1c9d3e5f7a2b',
    'عمر الخطيب',
    'حلب',
    'أدرس هندسة البرمجيات وأتدرّب على بناء واجهات عربية سهلة الاستخدام.',
    absolute(man05Photo),
    [0, 0, 17],
    'omar-alkhatib-dev',
    ['GitHub'],
    { email: 'google@skillloop.test', points: 0 },
  ),
  rana: person(
    legacyMemberId(1),
    'رنا الخطيب',
    'برلين',
    'مترجمة سورية وأدرّس الألمانية للقادمين الجدد من خلال مواقف السكن والعمل.',
    absolute(woman05Photo),
    [4.6, 10, 162],
    'rana-alkhatib-sprach',
    ['LinkedIn', 'Portfolio'],
    { points: 278 },
  ),
  salma: person(
    legacyMemberId(3),
    'سلمى ناصر',
    'إسطنبول',
    'أقيم في إسطنبول وأدرّس التركية للعرب وأراجع نصوص المتاجر الصغيرة.',
    null,
    [4.4, 8, 157],
    'salma-nasser-tr',
    ['LinkedIn'],
    { points: 84 },
  ),
  basel: person(
    legacyMemberId(6),
    'باسل عيسى',
    'السويداء',
    'أصوّر منتجات التعاونيات الزراعية وأعلّم أصحاب المشاريع التصوير بضوء النافذة.',
    absolute(man11Photo),
    [4.5, 8, 170],
    'basel-issa-photo',
    ['Instagram', 'Portfolio'],
    { points: 362 },
  ),
  aya: person(
    legacyMemberId(9),
    'آية حمدان',
    'رام الله',
    'أقدّم ورشاً في كتابة السيرة الذاتية وأدرّب الخريجين على المقابلات الأولى.',
    absolute(woman06Photo),
    [4.6, 11, 174],
    'aya-hamdan-career',
    ['LinkedIn'],
    { points: 244 },
  ),
  yazan: person(
    legacyMemberId(12),
    'يزن العلي',
    'درعا',
    'مطوّر Laravel أساعد الجمعيات والمتاجر على تنظيم مخزونها وربط أدواتها.',
    absolute(man03Photo),
    [4.5, 8, 151],
    'yazan-alali-dev',
    ['GitHub', 'LinkedIn'],
    { points: 95 },
  ),
  tala: person(
    legacyMemberId(13),
    'تالا نعمان',
    'إدلب',
    'أقدّم بودكاست محلياً وأحرّر المقابلات وأكتب الملخصات بالعربية.',
    null,
    [4.6, 7, 150],
    'tala-naaman-pod',
    ['SoundCloud', 'Instagram'],
    { points: 76 },
  ),
  kareem: person(
    legacyMemberId(19),
    'كريم منصور',
    'عمّان',
    'عازف غيتار أدرّس المبتدئين وأكتب توزيعات بسيطة للأغاني التي يختارونها.',
    absolute(man16Photo),
    [4.4, 7, 151],
    'kareem-mansour-guitar',
    ['SoundCloud', 'Instagram'],
    { points: 423 },
  ),
  mazen: person(
    legacyMemberId(2),
    'مازن العيسى',
    'اللاذقية',
    'أكتب محتوى للمقاهي والمطاعم الصغيرة وأساعد أصحابها على ترتيب جدول النشر.',
    absolute(man07Photo),
    [0, 0, 41],
    'mazen-alissa',
    ['Instagram', 'LinkedIn'],
  ),
  hassan: person(
    legacyMemberId(7),
    'حسان شهاب',
    'حمص',
    'أعدّ مقابلات قصيرة عن الحرف التقليدية وأتدرّب على تسجيل الصوت خارج الاستوديو.',
    absolute(man04Photo),
    [0, 0, 52],
    'hassan-shehab-audio',
    ['SoundCloud'],
    { suspended: true, points: 35 },
  ),
  omar: person(
    legacyMemberId(10),
    'عمر الكيالي',
    'إسطنبول',
    'مطوّر سوري مستقل أراجع مشاريع Laravel وأدرّب الفرق على ربطها بواجهات React.',
    absolute(man15Photo),
    [0, 0, 43],
    'omar-kayali-dev',
    ['GitHub', 'LinkedIn'],
  ),
  fadi: person(
    legacyMemberId(21),
    'فادي خوري',
    'حمص',
    'أصنع دفاتر مجلّدة يدوياً وأدرّس إصلاح الكتب القديمة في ورشتي بحمص.',
    absolute(man10Photo),
    [0, 0, 37],
    'fadi-khoury-books',
    ['Instagram'],
    { points: 60 },
  ),
};

export type MockPerson = (typeof people)[keyof typeof people];
export const roster = Object.values(people);
export const peopleById = new Map(roster.map((member) => [member.id, member]));

export const toUserSummary = ({
  id,
  fullName,
  photoUrl,
  ratingAvg,
  ratingCount,
  hasVerifiedBadge,
}: MockPerson): UserSummary => ({
  id,
  fullName,
  photoUrl,
  ratingAvg,
  ratingCount,
  hasVerifiedBadge,
});

export const toAdminPerson = (member: MockPerson) => ({
  ...toUserSummary(member),
  email: member.email,
  phone: member.phone,
});
