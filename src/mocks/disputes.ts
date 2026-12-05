import { env } from '@/config/env';
import { getMockService } from './services';
import { mockBookings } from './bookings';

/**
 * Fake screenshot URL. `disputes.handlers.ts` answers it with a small SVG, so the gallery shows
 * something without calling an outside site. Real URLs are signed and expire after 15 minutes.
 */
export const mockImageUrl = (key: string) => `${env.API_URL}/mock-files/${key}.svg`;

const HOUR = 3_600_000;
const plus = (iso: string, ms: number) => new Date(Date.parse(iso) + ms).toISOString();

/** Content for the four disputed services in the demo member's booking history. */
const CONTENT = {
  // Receiver side, open, provider hasn't answered yet.
  [getMockService(20).id]: (_: string, key: string) => ({
    reason: 'POOR_QUALITY' as const,
    description:
      'اتفقنا على قراءة نص الفيديو كاملاً بصوت هادئ، ووصلتني المقدمة فقط وبجودة تسجيل منخفضة. طلبت التعديل على واتساب ولم يصلني رد منذ ثلاثة أيام.',
    receiverImages: [mockImageUrl(`${key}-r1`), mockImageUrl(`${key}-r2`)],
    providerResponse: null,
    providerImages: [],
    providerRespondedAt: null,
    decision: null,
    receiverPercent: null,
    adminNote: null,
  }),
  // Receiver side, resolved with a split.
  [getMockService(14).id]: (openedAt: string, key: string) => ({
    reason: 'POOR_QUALITY' as const,
    description:
      'الترجمة وصلت كاملة لكن فيها أخطاء في المصطلحات التقنية في أكثر من فقرة، واضطررت لتصحيح جزء كبير منها بنفسي.',
    receiverImages: [mockImageUrl(`${key}-r1`)],
    providerResponse:
      'سلّمت الترجمة كاملة في موعدها، وصحّحت المصطلحات التي أشار إليها العميل في نفس اليوم كما يظهر في المحادثة.',
    providerImages: [mockImageUrl(`${key}-p1`)],
    providerRespondedAt: plus(openedAt, 6 * HOUR),
    decision: 'SPLIT' as const,
    receiverPercent: 40,
    adminNote:
      'العمل سُلّم كاملاً لكن بأخطاء في المصطلحات صُحّح بعضها لاحقاً، لذا قُسمت النقاط: 40% للمستفيد و60% لمقدّم الخدمة.',
  }),
  // Provider side, open, waiting for my reply.
  [getMockService(102).id]: (_: string, key: string) => ({
    reason: 'PROVIDER_NO_SHOW' as const,
    description:
      'انتظرت في الموعد المحدد أكثر من 20 دقيقة على الرابط المتفق عليه ولم يحضر مقدّم الخدمة، وعندما راجعت الحجز لاحقاً وجدت أنه سُجّل على أنه تم التسليم.',
    receiverImages: [mockImageUrl(`${key}-r1`)],
    providerResponse: null,
    providerImages: [],
    providerRespondedAt: null,
    decision: null,
    receiverPercent: null,
    adminNote: null,
  }),
  // Provider side, resolved in my favour.
  [getMockService(101).id]: (openedAt: string, key: string) => ({
    reason: 'NOT_AS_DESCRIBED' as const,
    description:
      'الشعار لا يتضمن رسمة الميكروفون التي توقعتها، والنسخة الصغيرة لا تظهر فيها تفاصيل الحروف.',
    receiverImages: [mockImageUrl(`${key}-r1`), mockImageUrl(`${key}-r2`)],
    providerResponse:
      'اعتمدنا شعاراً كتابياً في الرسائل قبل بدء التنفيذ. أرفقت الموافقة ونسخة مبسطة مخصصة للمقاسات الصغيرة.',
    providerImages: [mockImageUrl(`${key}-p1`), mockImageUrl(`${key}-p2`)],
    providerRespondedAt: plus(openedAt, 3 * HOUR),
    decision: 'PAY_PROVIDER' as const,
    receiverPercent: 0,
    adminNote:
      'المستلم وافق على الشعار الكتابي قبل التنفيذ، والتسليم شمل النسخة الصغيرة المتفق عليها.',
  }),
};

/** In-memory store, one dispute per booking that has a `disputeId`. */
export const seededDisputes = mockBookings.flatMap((b) => {
  const content = CONTENT[b.serviceId];
  if (!b.disputeId || !content) return [];
  const openedAt = b.events.find((e) => e.toStatus === 'DISPUTED')?.createdAt ?? b.updatedAt;
  const key = b.disputeId.slice(-4);
  return [
    {
      id: b.disputeId,
      bookingId: b.id,
      status: b.status === 'RESOLVED' ? ('RESOLVED' as const) : ('OPEN' as const),
      createdAt: openedAt,
      ...content(openedAt, key),
      resolvedAt: b.events.find((event) => event.toStatus === 'RESOLVED')?.createdAt ?? null,
    },
  ];
});
