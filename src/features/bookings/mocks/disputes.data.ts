import { env } from '@/config/env';
import type { Dispute } from '../schemas/review-dispute.schema';
import { mockBookings } from './bookings.data';

/**
 * Fake screenshot URL. `disputes.handlers.ts` answers it with a small SVG, so the gallery shows
 * something without calling an outside site. Real URLs are signed and expire after 15 minutes.
 */
export const mockImageUrl = (key: string) => `${env.API_URL}/mock-files/${key}.svg`;

const HOUR = 3_600_000;
const plus = (iso: string, ms: number) => new Date(Date.parse(iso) + ms).toISOString();

type DisputeSeed = Omit<Dispute, 'id' | 'bookingId' | 'createdAt' | 'status'>;

/** Content per seeded booking title (seeds 5, 6, 17, 18 in `bookings.data.ts`). */
const CONTENT: Record<string, (openedAt: string, key: string) => DisputeSeed> = {
  // Receiver side, open, provider hasn't answered yet.
  'تعليق صوتي لإعلان قصير': (_, key) => ({
    reason: 'NOT_DELIVERED',
    description:
      'اتفقنا على تعليق صوتي مدته 30 ثانية بصوت هادئ، ووصلني ملف مدته 10 ثوانٍ فقط وبجودة تسجيل منخفضة. طلبت التعديل على واتساب ولم يصلني رد منذ ثلاثة أيام.',
    receiverImages: [mockImageUrl(`${key}-r1`), mockImageUrl(`${key}-r2`)],
    providerResponse: null,
    providerImages: [],
    providerRespondedAt: null,
    decision: null,
    receiverPercent: null,
    adminNote: null,
    resolvedAt: null,
  }),
  // Receiver side, resolved with a split.
  'ترجمة مقال تقني': (openedAt, key) => ({
    reason: 'POOR_QUALITY',
    description:
      'الترجمة وصلت كاملة لكن فيها أخطاء في المصطلحات التقنية في أكثر من فقرة، واضطررت لتصحيح جزء كبير منها بنفسي.',
    receiverImages: [mockImageUrl(`${key}-r1`)],
    providerResponse:
      'سلّمت الترجمة كاملة في موعدها، وصحّحت المصطلحات التي أشار إليها العميل في نفس اليوم كما يظهر في المحادثة.',
    providerImages: [mockImageUrl(`${key}-p1`)],
    providerRespondedAt: plus(openedAt, 6 * HOUR),
    decision: 'SPLIT',
    receiverPercent: 40,
    adminNote:
      'العمل سُلّم كاملاً لكن بأخطاء في المصطلحات صُحّح بعضها لاحقاً، لذا قُسمت النقاط: 40% للمستفيد و60% لمقدّم الخدمة.',
    resolvedAt: plus(openedAt, 30 * HOUR),
  }),
  // Provider side, open, waiting for my reply.
  'جلسة React للمبتدئين': (_, key) => ({
    reason: 'PROVIDER_NO_SHOW',
    description:
      'انتظرت في الموعد المحدد أكثر من 20 دقيقة على الرابط المتفق عليه ولم يحضر مقدّم الخدمة، ولم يرسل أي رسالة اعتذار.',
    receiverImages: [mockImageUrl(`${key}-r1`)],
    providerResponse: null,
    providerImages: [],
    providerRespondedAt: null,
    decision: null,
    receiverPercent: null,
    adminNote: null,
    resolvedAt: null,
  }),
  // Provider side, resolved in my favour.
  'صفحة هبوط بـ Tailwind': (openedAt, key) => ({
    reason: 'NOT_AS_DESCRIBED',
    description:
      'الصفحة لا تحتوي على قسم الأسعار المذكور في وصف الخدمة، والتصميم على الجوال غير مرتب.',
    receiverImages: [mockImageUrl(`${key}-r1`), mockImageUrl(`${key}-r2`)],
    providerResponse:
      'قسم الأسعار لم يكن ضمن الاتفاق كما في رسالة الحجز، والصفحة متجاوبة على كل المقاسات. أرفقت لقطات من الجوال.',
    providerImages: [mockImageUrl(`${key}-p1`), mockImageUrl(`${key}-p2`)],
    providerRespondedAt: plus(openedAt, 3 * HOUR),
    decision: 'PAY_PROVIDER',
    receiverPercent: 0,
    adminNote: 'نص الحجز لا يذكر قسم الأسعار، والصفحة تعمل على الجوال كما في اللقطات المرفقة.',
    resolvedAt: plus(openedAt, 20 * HOUR),
  }),
};

/** In-memory store, one dispute per booking that has a `disputeId`. */
export const mockDisputes: Dispute[] = mockBookings.flatMap((b) => {
  const content = CONTENT[b.serviceTitle];
  if (!b.disputeId || !content) return [];
  const openedAt = b.events.find((e) => e.toStatus === 'DISPUTED')?.createdAt ?? b.updatedAt;
  const key = b.disputeId.slice(-4);
  return [
    {
      id: b.disputeId,
      bookingId: b.id,
      status: b.status === 'RESOLVED' ? 'RESOLVED' : 'OPEN',
      createdAt: openedAt,
      ...content(openedAt, key),
    },
  ];
});
