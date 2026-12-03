import { cn } from '@/shared/lib/cn';
import mastercardUrl from '../assets/mastercard.webp';
import visaUrl from '../assets/visa.webp';

const BRANDS = [
  { name: 'Visa', src: visaUrl },
  { name: 'Mastercard', src: mastercardUrl },
] as const;

export type CardBrandsProps = {
  className?: string;
};

/** The card networks a card payment accepts, as their logo badges (the alt text names them). */
export function CardBrands({ className }: CardBrandsProps) {
  return (
    <span className={cn('flex items-center gap-1.5', className)}>
      {BRANDS.map(({ name, src }) => (
        <img
          key={name}
          src={src}
          alt={name}
          width={37}
          height={24}
          loading="lazy"
          className="h-6 w-auto"
        />
      ))}
    </span>
  );
}
