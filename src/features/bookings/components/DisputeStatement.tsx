import type { ReactNode } from 'react';
import { ImageGallery } from '@/shared/components/ImageGallery';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Card } from '@/shared/components/ui/Card';
import { formatDateTime } from '@/shared/lib/format';
import { BookingIcon } from './BookingIcon';

export type DisputeStatementAuthor = {
  /** Shown as «أنت» when it's me. */
  name: string;
  photoUrl: string | null;
  isMe: boolean;
  /** «العميل» or «مقدّم الخدمة». */
  role: string;
};

export type DisputeStatementProps = {
  title: string;
  author: DisputeStatementAuthor;
  /** When it was sent. `null` while there is nothing yet. */
  sentAt: string | null;
  text: string | null;
  images: string[];
  /** Chip at the end of the header (the reason, or «رد نهائي»). */
  tag?: ReactNode;
  /** Shown instead of the text while there is none (e.g. no reply yet). */
  empty?: ReactNode;
};

/** One side's statement in a dispute: who said it and when, the text, then the screenshots. */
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
    <Card className="flex flex-col gap-4 p-4 sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {author.isMe ? (
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-primary">
              <BookingIcon name="user" className="size-4.5" />
            </span>
          ) : (
            <Avatar name={author.name} src={author.photoUrl} decorative />
          )}
          <div className="flex min-w-0 flex-col">
            <h2 className="font-bold">{title}</h2>
            <span className="text-xs text-muted-foreground">
              {author.isMe ? 'أنت' : author.name} · {author.role}
              {sentAt && (
                <>
                  {' · '}
                  <time dateTime={sentAt}>{formatDateTime(sentAt)}</time>
                </>
              )}
            </span>
          </div>
        </div>
        {tag}
      </header>

      {text ? (
        <>
          <p className="text-[15px]/7 whitespace-pre-line bidi-plaintext">{text}</p>
          {images.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-border pt-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <BookingIcon name="image" className="size-4" />
                لقطات الشاشة ({images.length})
              </span>
              <ImageGallery
                title={title}
                columns={5}
                className="grid-cols-4 sm:grid-cols-5"
                images={images.map((src, i) => ({
                  id: src,
                  src,
                  alt: `لقطة شاشة ${i + 1} من ${title}`,
                }))}
              />
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-results-band px-4 py-6 text-center">
          {empty}
        </div>
      )}
    </Card>
  );
}
