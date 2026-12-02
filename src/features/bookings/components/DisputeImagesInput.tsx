import { useId, useRef } from 'react';
import { Button } from '@/shared/components/ui/Button';

const ACCEPT = 'image/jpeg,image/png,image/webp';

export type DisputeImagesInputProps = {
  /** Id of the visible label («لقطات شاشة…»), read before the button. */
  labelId: string;
  files: File[];
  onChange: (files: File[]) => void;
  /** Id of the error message under the field. */
  errorId?: string;
};

function chosenText(n: number) {
  if (n === 0) return 'لم تختر صوراً بعد';
  if (n === 1) return 'صورة واحدة مختارة';
  if (n === 2) return 'صورتان مختارتان';
  return `${n} صور مختارة`;
}

/**
 * Screenshot picker for a dispute: an Arabic button and the chosen count, in place of the
 * browser's own file field (which reads «Choose Files / No file chosen» and can't be styled).
 */
export function DisputeImagesInput({ labelId, files, onChange, errorId }: DisputeImagesInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonId = useId();
  const statusId = useId();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
        onChange={(e) => {
          onChange(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />
      <Button
        id={buttonId}
        type="button"
        variant="outline"
        size="sm"
        onClick={() => inputRef.current?.click()}
        aria-labelledby={`${labelId} ${buttonId}`}
        aria-describedby={[statusId, errorId].filter(Boolean).join(' ')}
      >
        {files.length ? 'غيّر الصور' : 'اختر الصور'}
      </Button>
      <span id={statusId} aria-live="polite" className="text-sm text-muted-foreground">
        {chosenText(files.length)}
      </span>
    </div>
  );
}
