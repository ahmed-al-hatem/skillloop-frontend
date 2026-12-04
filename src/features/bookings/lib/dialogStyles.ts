/** Shared classes of the booking dialogs (design: «نوافذ التأكيد» and «نوافذ النماذج»). */

/** The main button: fills the row, next to a compact «رجوع» / «إلغاء». */
export const DIALOG_MAIN_BUTTON = 'h-12 min-w-0 flex-1 rounded-[14px] text-[15px] font-extrabold';
/** Soft purple glow under a primary main button. */
export const DIALOG_GLOW = 'shadow-lg shadow-primary/35';
export const DIALOG_BACK_BUTTON =
  'h-12 shrink-0 rounded-[14px] bg-surface px-5 text-[15px] font-bold border-border';

/** Text fields: tinted until focused, then white with a purple ring. */
export const DIALOG_FIELD =
  'rounded-2xl border-[1.5px] bg-placeholder px-3.5 py-3 focus-visible:border-primary focus-visible:bg-surface focus-visible:ring-4 focus-visible:ring-primary/15';

export const DIALOG_LABEL = 'text-sm font-bold';
