import { useEffect, useState } from 'react';
import { BookingIcon } from './BookingIcon';

export type DisputeImageThumbProps = {
  file: File;
  /** 1-based, for the remove button's label. */
  index: number;
  onRemove: () => void;
};

/** Preview of a chosen screenshot with a remove button. The preview URL is freed on unmount. */
export function DisputeImageThumb({ file, index, onRemove }: DisputeImageThumbProps) {
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    const url = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL must be created and revoked together
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <li className="relative size-16 overflow-hidden rounded-[10px] border border-border bg-muted sm:size-18">
      {src && (
        <img src={src} alt={`الصورة ${index}: ${file.name}`} className="size-full object-cover" />
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`إزالة الصورة ${index}`}
        className="absolute end-1 top-1 grid size-6 place-items-center rounded-full bg-foreground/75 text-background transition-colors hover:bg-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <BookingIcon name="close" className="size-3.5" strokeWidth={2.4} />
      </button>
    </li>
  );
}
