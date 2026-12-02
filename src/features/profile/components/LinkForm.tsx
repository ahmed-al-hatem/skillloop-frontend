import { useId, useRef, useState } from 'react';
import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/lib/cn';
import {
  detectPlatform,
  LINK_PLATFORMS,
  platformOf,
  resolveLink,
  type LinkPlatform,
} from '../lib/linkPlatforms';
import type { Link } from '../schemas/profile.schema';
import { PlatformIcon } from './PlatformIcon';
import { ProfileIcon } from './ProfileIcon';

const BACK = 'M9 6l6 6-6 6';
const CHECK = 'm5 12 5 5 9-10';
const ANY =
  'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71';

export type LinkFormProps = {
  titleId: string;
  /** The link being edited; omit to add one. */
  link?: Link;
  /** My other links (for "one per platform" and duplicates). */
  others: readonly Link[];
  isSaving: boolean;
  onBack: () => void;
  /** `name` is the platform's label (plan §2.1 #11). */
  onSave: (link: { name: string; url: string }) => void;
};

/**
 * «رابط جديد» / «تعديل الرابط» (design `ProfileMe`): paste a URL (the platform is recognised from
 * the domain) or pick a platform and type a username; the message under the field says what
 * will be saved, or what's wrong.
 */
export function LinkForm({ titleId, link, others, isSaving, onBack, onSave }: LinkFormProps) {
  const fieldId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [raw, setRaw] = useState(link?.url ?? '');
  const [chosen, setChosen] = useState<LinkPlatform | undefined>(link && platformOf(link));
  // Editing keeps the saved platform as if picked, so a bare username still uses it.
  const [picked, setPicked] = useState(Boolean(link));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [touched, setTouched] = useState(false);

  const result = resolveLink(raw, chosen, others);
  const platform = result.platform ?? chosen;
  const showError = Boolean(result.error) && (touched || raw.trim().length > 3);
  const usedByOthers = (p: LinkPlatform) =>
    p.one && others.some((o) => platformOf(o).key === p.key);

  const submit = () => {
    if (result.error || !result.url) {
      setTouched(true);
      inputRef.current?.focus();
      return;
    }
    onSave({
      name: (platform ?? LINK_PLATFORMS[LINK_PLATFORMS.length - 1]).label,
      url: result.url,
    });
  };

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="flex items-center gap-1.5 border-b border-border px-2.5 py-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="رجوع إلى الروابط"
          className="flex size-9 items-center justify-center rounded-lg hover:bg-accent"
        >
          <ProfileIcon d={BACK} className="size-4.5" />
        </button>
        <h2 id={titleId} className="text-[15px] font-bold">
          {link ? 'تعديل الرابط' : 'رابط جديد'}
        </h2>
      </div>

      <div className="flex flex-col gap-3 px-4 py-3.5">
        <label htmlFor={fieldId} className="text-sm font-semibold">
          الرابط
        </label>
        <div className="flex items-center gap-2">
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setPickerOpen((open) => !open)}
              aria-haspopup="listbox"
              aria-expanded={pickerOpen}
              aria-label={`المنصة: ${platform?.label ?? 'اختر المنصة'}`}
              title={platform?.label ?? 'اختر المنصة'}
              className={cn(
                'flex size-11 items-center justify-center rounded-[10px] border-[1.5px] transition-colors',
                platform ? 'border-primary/60 text-primary' : 'border-input text-muted-foreground',
                pickerOpen && 'border-primary ring-3 ring-primary/25',
              )}
            >
              {platform ? (
                <PlatformIcon platform={platform} />
              ) : (
                <ProfileIcon d={ANY} className="size-5" />
              )}
            </button>
            {pickerOpen && (
              <div
                role="listbox"
                aria-label="اختر المنصة"
                className="absolute start-0 top-full z-10 mt-1.5 flex max-h-64 w-52 flex-col overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg"
              >
                {LINK_PLATFORMS.map((option) => {
                  const used = usedByOthers(option);
                  const selected = platform?.key === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      disabled={used}
                      onClick={() => {
                        setChosen(option);
                        setPicked(true);
                        setPickerOpen(false);
                        inputRef.current?.focus();
                      }}
                      className={cn(
                        'flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-start text-sm hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45',
                        selected && 'bg-accent',
                      )}
                    >
                      <PlatformIcon platform={option} className="size-4.5" />
                      <span className="flex-1">{option.label}</span>
                      {used && <span className="text-xs text-muted-foreground">مضاف</span>}
                      {selected && <ProfileIcon d={CHECK} className="text-primary" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <input
            ref={inputRef}
            id={fieldId}
            type="url"
            dir="ltr"
            inputMode="url"
            autoComplete="url"
            value={raw}
            onChange={(event) => {
              const value = event.target.value;
              setRaw(value);
              const detected = detectPlatform(value);
              if (detected) {
                setChosen(detected);
                setPicked(false);
              } else if (!picked) {
                // A platform only guessed from an earlier URL shouldn't block another site.
                setChosen(undefined);
              }
            }}
            onBlur={() => raw.trim() && setTouched(true)}
            placeholder={platform?.placeholder ?? 'https://… أو اسم المستخدم'}
            aria-invalid={showError || undefined}
            aria-describedby={`${fieldId}-message ${fieldId}-hint`}
            className={cn(
              'h-11 min-w-0 flex-1 rounded-[10px] border border-input bg-background px-3 text-start font-latin text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              showError && 'border-danger',
            )}
          />
        </div>
        <div
          id={`${fieldId}-message`}
          aria-live="polite"
          className="flex min-h-5 flex-wrap items-center gap-1.5 text-xs"
        >
          {showError ? (
            <>
              <span className="text-danger">{result.error}</span>
              {result.canAddHttps && (
                <button
                  type="button"
                  onClick={() => setRaw(`https://${raw.trim()}`)}
                  className="font-semibold text-primary hover:underline"
                >
                  أضف https://
                </button>
              )}
            </>
          ) : result.url ? (
            <span className="inline-flex items-center gap-1 text-success">
              <ProfileIcon d={CHECK} className="size-3.5" />
              {result.detected && !picked && platform ? `تعرّفنا على ${platform.label} · ` : ''}
              يُحفظ كـ <bdi dir="ltr">{result.url}</bdi>
            </span>
          ) : null}
        </div>
        <p id={`${fieldId}-hint`} className="text-xs leading-[1.6] text-muted-foreground">
          الصق الرابط أو اكتب اسم المستخدم بعد اختيار المنصة، ونتعرّف على المنصة من النطاق تلقائياً.
          رابط الموقع الشخصي والروابط الأخرى تبدأ بـ <bdi dir="ltr">https://</bdi> فقط.
        </p>
      </div>

      <div className="flex justify-end gap-2 border-t border-border px-4 py-3">
        <Button type="button" variant="outline" onClick={onBack} disabled={isSaving}>
          إلغاء
        </Button>
        <Button type="submit" isLoading={isSaving}>
          {isSaving ? 'جارٍ الحفظ…' : link ? 'حفظ الرابط' : 'أضف الرابط'}
        </Button>
      </div>
    </form>
  );
}
