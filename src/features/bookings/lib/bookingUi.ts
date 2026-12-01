/** Shared class strings of the booking step (approved design: 52px buttons, 14px radius). */

const actionBase =
  'inline-flex h-13 items-center justify-center gap-2.5 rounded-[14px] px-6 text-base font-bold transition-[background-color,box-shadow,opacity] duration-micro focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-60';

/** Main action: purple with the soft purple glow of the service cards. */
export const primaryActionClass = `${actionBase} bg-primary text-primary-foreground shadow-service-hover hover:bg-primary/90`;

/** Second action next to the main one. */
export const secondaryActionClass = `${actionBase} border border-border bg-surface text-foreground hover:bg-muted`;

/** Round 40px icon button on the header band (back, close). */
export const bandIconButtonClass =
  'flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface/80 text-foreground backdrop-blur-sm transition-colors duration-micro hover:bg-surface focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-45';

/** Colors of each banner / card tone (semantic tokens, light and dark). */
export const toneClasses = {
  danger: { surface: 'bg-danger-muted', text: 'text-danger' },
  warning: { surface: 'bg-warning-muted', text: 'text-warning' },
  info: { surface: 'bg-info-muted', text: 'text-info' },
} as const;
