import { cn } from '@/shared/lib/cn';
import aiServicesUrl from '../assets/icons/ai-services.svg';
import allUrl from '../assets/icons/all.svg';
import businessUrl from '../assets/icons/business.svg';
import cookingUrl from '../assets/icons/cooking.svg';
import designUrl from '../assets/icons/design.svg';
import digitalMarketingUrl from '../assets/icons/digital-marketing.svg';
import generalUrl from '../assets/icons/general.svg';
import languagesUrl from '../assets/icons/languages.svg';
import musicUrl from '../assets/icons/music.svg';
import programmingUrl from '../assets/icons/programming.svg';
import voiceOverUrl from '../assets/icons/voice-over.svg';

/** Small category icons from the skills page design (Figma), keyed by `Category.icon`. */
const GLYPHS: Record<string, string> = {
  'ai-services': aiServicesUrl,
  business: businessUrl,
  cooking: cookingUrl,
  design: designUrl,
  'digital-marketing': digitalMarketingUrl,
  general: generalUrl,
  languages: languagesUrl,
  music: musicUrl,
  programming: programmingUrl,
  'voice-over': voiceOverUrl,
};

/** Key for the "all categories" chip. Not a `Category.icon` value. */
export const ALL_CATEGORIES_GLYPH = 'all';

export type CategoryGlyphProps = {
  /** `Category.icon`, or `ALL_CATEGORIES_GLYPH`. Unknown keys get the generic "other" icon. */
  icon: string | null;
  className?: string;
};

/** Decorative 24px category icon used on chips, service cards and service details. */
export function CategoryGlyph({ icon, className }: CategoryGlyphProps) {
  const url = icon === ALL_CATEGORIES_GLYPH ? allUrl : ((icon && GLYPHS[icon]) ?? generalUrl);
  return (
    <img
      src={url}
      width={24}
      height={24}
      alt=""
      aria-hidden="true"
      className={cn('size-6 shrink-0 object-contain', className)}
    />
  );
}
