import type { ReactNode } from 'react';
import { ImageGallery } from '@/shared/components/ImageGallery';
import { Card } from '@/shared/components/ui/Card';
import { formatDateTime } from '@/shared/lib/format';
import { BookingIcon } from './BookingIcon';

export type DisputeStatementProps = {
  title: string;
  /** Whose words these are, e.g. «من العميل». */
  author: string;
  /** When it was sent. `null` while there is nothing yet. */
  sentAt: string | null;
  text: string | null;
  images: string[];
  /** Chip next to the title (the dispute reason). */
  tag?: ReactNode;
  /** Shown instead of the text while there is none (e.g. no reply yet). */
  empty?: ReactNode;
};

/** One side's statement in a dispute: the complaint or the provider's reply, with screenshots. */
export function DisputeStatement({
  title,
  author,
  sentAt,
  text,
  images,
  tag,
  empty,
}: DisputeStatementProps) {
  return (
    <Card className="flex flex-col gap-3 p-4 sm:p-5">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-bold">{title}</h2>
          <span className="text-xs text-muted-foreground">
            {author}
            {sentAt && ` · ${formatDateTime(sentAt)}`}
          </span>
        </div>
        {tag}
      </header>
      {text ? (
        <>
          <p className="text-sm/7 whitespace-pre-line bidi-plaintext">{text}</p>
          {images.length > 0 && (
            <ImageGallery
              title={title}
              images={images.map((src, i) => ({
                id: src,
                src,
                alt: `لقطة شاشة ${i + 1} — ${author}`,
              }))}
            />
          )}
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-6 text-center text-sm text-muted-foreground">
          <BookingIcon name="clock" className="size-6" />
          {empty}
        </div>
      )}
    </Card>
  );
}
