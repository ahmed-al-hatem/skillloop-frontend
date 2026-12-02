import type { ComponentProps, ComponentType } from 'react';
import AE from 'country-flag-icons/react/3x2/AE';
import EG from 'country-flag-icons/react/3x2/EG';
import IQ from 'country-flag-icons/react/3x2/IQ';
import JO from 'country-flag-icons/react/3x2/JO';
import LB from 'country-flag-icons/react/3x2/LB';
import PS from 'country-flag-icons/react/3x2/PS';
import SA from 'country-flag-icons/react/3x2/SA';
// Syria: this package ships the current flag (green / white / black, three red stars).
import SY from 'country-flag-icons/react/3x2/SY';
import type { PhoneCountryCode } from '@/shared/lib/phone';
import { cn } from '@/shared/lib/cn';

const FLAGS: Record<PhoneCountryCode, ComponentType<ComponentProps<typeof SY>>> = {
  AE,
  EG,
  IQ,
  JO,
  LB,
  PS,
  SA,
  SY,
};

export type CountryFlagProps = {
  code: PhoneCountryCode;
  className?: string;
};

/** Decorative SVG flag (emoji flags do not render on Windows). The country name sits next to it. */
export function CountryFlag({ code, className }: CountryFlagProps) {
  const Flag = FLAGS[code];
  return (
    <Flag
      aria-hidden="true"
      className={cn('h-4 w-6 shrink-0 rounded-[3px] border border-border/60', className)}
    />
  );
}
