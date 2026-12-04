import { useId, useRef } from 'react';
import { cn } from '@/shared/lib/cn';
import { BookingIcon } from './BookingIcon';
import { DisputeImageThumb } from './DisputeImageThumb';

const ACCEPT = 'image/jpeg,image/png,image/webp';
const MAX_FILES = 5;

export type DisputeImagesInputProps = {
  /** Id of the visible label («لقطات شاشة…»), read before the add button. */
  labelId: string;
  files: File[];
  onChange: (files: File[]) => void;
  /** Id of the error message under the field. */
  errorId?: string;
};

/**
 * Screenshot picker for a dispute: previews with a remove button and an «إضافة» tile that adds
 * more (instead of the browser's own file field). Limits are checked by the form schema, so an
 * over-limit pick shows its error rather than being dropped silently.
 */
export function DisputeImagesInput({ labelId, files, onChange, errorId }: DisputeImagesInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonId = useId();
  const statusId = useId();
  const full = files.length >= MAX_FILES;

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
        onChange={(e) => {
          onChange([...files, ...Array.from(e.target.files ?? [])]);
          e.target.value = '';
        }}
      />
      <ul className="flex flex-wrap gap-2">
        {files.map((file, i) => (
          <DisputeImageThumb
            key={`${file.name}-${file.lastModified}-${i}`}
            file={file}
            index={i + 1}
            onRemove={() => onChange(files.filter((_, j) => j !== i))}
          />
        ))}
        {!full && (
          <li>
            <button
              id={buttonId}
              type="button"
              onClick={() => inputRef.current?.click()}
              aria-labelledby={`${labelId} ${buttonId}`}
              aria-describedby={[statusId, errorId].filter(Boolean).join(' ')}
              className={cn(
                'flex size-16 flex-col items-center justify-center gap-1 rounded-[10px] border-[1.5px] border-dashed border-input bg-card text-xs font-semibold text-muted-foreground sm:size-18',
                'transition-colors hover:border-primary hover:bg-accent hover:text-primary',
                'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              )}
            >
              <BookingIcon name="plus" className="size-5" />
              إضافة
            </button>
          </li>
        )}
      </ul>
      <p
        id={statusId}
        aria-live="polite"
        className="flex flex-wrap gap-x-2 text-xs text-muted-foreground"
      >
        <span dir="ltr" className="font-latin font-semibold text-foreground">
          {files.length} / {MAX_FILES}
        </span>
        <span>JPG أو PNG أو WEBP، حتى 5 ميغابايت للصورة</span>
      </p>
    </div>
  );
}
