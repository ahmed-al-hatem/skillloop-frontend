/** Copy, icon and tone of each result state (design `ProfileMe`, `buyDemo` = checking/success/failed/expired). */
export const RESULT_COPY = {
  checking: {
    title: 'نتحقق من دفعتك',
    body: 'رجعت من صفحة الدفع. نتأكد من البوابة الآن، وقد يستغرق ذلك لحظات. لا تغلق الصفحة.',
    icon: 'M21 12a9 9 0 1 1-6.2-8.6',
    tone: 'bg-accent text-primary',
  },
  stillPending: {
    title: 'ما زالت دفعتك قيد المعالجة',
    body: 'لم تصلنا نتيجة البوابة بعد. تُضاف النقاط تلقائياً عند التأكيد وسنرسل لك إشعاراً حينها، وتجد حالة الدفعة في «دفعاتي».',
    icon: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    tone: 'bg-accent text-primary',
  },
  paid: {
    title: 'أُضيفت نقاطك',
    body: '',
    icon: 'M20 6 9 17l-5-5',
    tone: 'bg-success-muted text-success',
  },
  failed: {
    title: 'تعذّر الدفع',
    body: 'لم تُخصم أي مبالغ ولم تتغير نقاطك. تحقق من بيانات البطاقة أو جرّب وسيلة أخرى.',
    icon: 'M6 6l12 12M18 6 6 18',
    tone: 'bg-danger-muted text-danger',
  },
  expired: {
    title: 'انتهت صلاحية الدفعة',
    body: 'لم تكمل الدفع في الوقت المحدد، فأُلغيت العملية. لم تُخصم أي مبالغ.',
    icon: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    tone: 'bg-muted text-muted-foreground',
  },
  cancelled: {
    title: 'لم تكتمل عملية الدفع',
    body: 'أغلقت صفحة الدفع قبل إتمامها، فلم تُخصم أي مبالغ ولم تُضف نقاط. يمكنك المحاولة من جديد متى شئت.',
    icon: 'M6 6l12 12M18 6 6 18',
    tone: 'bg-muted text-muted-foreground',
  },
  pendingVerification: {
    title: 'استلمنا إثبات التحويل',
    body: 'يراجع فريق SkillLoop عملية التحويل الآن. لن تُضاف النقاط إلا بعد التحقق منها، وسنراسلك عند صدور القرار.',
    icon: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    tone: 'bg-warning-muted text-warning',
  },
  rejected: {
    title: 'لم نتمكن من التحقق من التحويل',
    body: 'لم تُضف نقاط إلى رصيدك. راجع السبب أدناه ثم أرسل إثباتاً جديداً أو ابدأ دفعة جديدة.',
    icon: 'M6 6l12 12M18 6 6 18',
    tone: 'bg-danger-muted text-danger',
  },
} as const;

export type ResultState = keyof typeof RESULT_COPY;
