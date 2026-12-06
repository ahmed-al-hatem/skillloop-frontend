export const STEP_ICONS = {
  photo:
    'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  bio: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  phone:
    'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  service: 'M21 8 12 3 3 8l9 5 9-5zM3 8v8l9 5 9-5V8',
  links:
    'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
};
/** The raised white card of the profile page. */
export const PROFILE_CARD =
  'rounded-[20px] border border-border-subtle bg-surface-raised shadow-service';

export const CHECK_ICON = 'M20 6 9 17l-5-5';
export const PLUS_ICON = 'M12 5v14M5 12h14';

/** One of the 5 steps of «أكمل ملفك». */
export type ProfileStep = {
  key: keyof typeof STEP_ICONS;
  /** Shown while missing («أضف صورة شخصية»). */
  todo: string;
  /** Shown once done, in «أنجزت». */
  doneLabel: string;
  /** Short action next to the step. */
  cta: string;
  /** Action of the purple card's button. */
  heroCta: string;
  /** Why the step matters, on the purple card. */
  hint: string;
  done: boolean;
  /** Opens the control that completes the step. */
  go: () => void;
};
