import { useEffect, useId, useRef, useState } from 'react';
import { toApiError } from '@/shared/api/client';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { Button } from '@/shared/components/ui/Button';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/lib/cn';
import { useAddMyLink, useDeleteMyLink, useMyLinks, useUpdateMyLink } from '../api/profile.queries';
import { platformOf, shortUrl } from '../lib/linkPlatforms';
import { MAX_LINKS, type Link } from '../schemas/profile.schema';
import { LinkForm } from './LinkForm';
import { PlatformIcon } from './PlatformIcon';
import { ProfileIcon } from './ProfileIcon';

const PLUS = 'M12 5v14M5 12h14';
const PENCIL = 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z';
const TRASH = 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3';
const iconButton =
  'flex size-9 items-center justify-center rounded-lg transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/** Lets «أكمل ملفك» open this editor. */
export const LINKS_BUTTON_ID = 'profile-links-button';

type View = { kind: 'list' } | { kind: 'form'; link?: Link };

/**
 * «إدارة روابط التواصل» on `/me` (design `ProfileMe`): a popover listing my links (edit, delete
 * with confirm) and a form to add or edit one, max 10 (`LIMIT_REACHED`). Esc or a click outside
 * closes it and focus returns to the button.
 */
export function SocialLinksEditor() {
  const toast = useToast();
  const popoverId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [view, setView] = useState<View | null>(null);
  const [toDelete, setToDelete] = useState<Link | null>(null);
  const links = useMyLinks();
  const addLink = useAddMyLink();
  const updateLink = useUpdateMyLink();
  const deleteLink = useDeleteMyLink();
  const items = links.data ?? [];
  const full = items.length >= MAX_LINKS;

  const close = () => {
    setView(null);
    buttonRef.current?.focus();
  };

  // Click outside closes (not while the delete confirm, a separate dialog, is open).
  useEffect(() => {
    if (!view || toDelete) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setView(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [view, toDelete]);

  const save = async (link: { name: string; url: string }, editing?: Link) => {
    try {
      if (editing) await updateLink.mutateAsync({ id: editing.id, body: link });
      else await addLink.mutateAsync(link);
      toast.success(editing ? 'حُفظ الرابط' : 'أُضيف الرابط', {
        description: `رابط ${link.name} يظهر الآن في ملفك.`,
      });
      setView({ kind: 'list' });
    } catch (cause) {
      const error = toApiError(cause);
      toast.error('لم يُحفظ الرابط', {
        description:
          error.code === 'LIMIT_REACHED' ? `وصلت إلى ${MAX_LINKS} روابط.` : error.message,
      });
    }
  };

  return (
    <div
      ref={rootRef}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && view && !toDelete) {
          event.stopPropagation();
          close();
        }
      }}
    >
      <button
        ref={buttonRef}
        id={LINKS_BUTTON_ID}
        type="button"
        onClick={() => (view ? close() : setView({ kind: 'list' }))}
        aria-haspopup="dialog"
        aria-expanded={Boolean(view)}
        aria-controls={view ? popoverId : undefined}
        aria-label="إدارة روابط التواصل"
        title="إدارة الروابط"
        className={cn(
          'flex size-10 items-center justify-center rounded-full border border-dashed border-border transition-colors hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none',
          view && 'border-solid border-primary text-primary',
        )}
      >
        <ProfileIcon d={PLUS} className="size-5" />
      </button>

      {view && (
        <div
          id={popoverId}
          role="dialog"
          aria-labelledby={`${popoverId}-title`}
          className="fixed inset-x-4 top-24 z-30 rounded-[14px] border border-border bg-popover text-start text-popover-foreground shadow-lg sm:absolute sm:inset-x-auto sm:start-0 sm:top-full sm:mt-2 sm:w-[22rem]"
        >
          {view.kind === 'list' ? (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
                <h2 id={`${popoverId}-title`} className="text-[15px] font-bold">
                  روابط التواصل
                </h2>
                <span dir="ltr" className="font-latin text-xs text-muted-foreground">
                  {items.length} / {MAX_LINKS}
                </span>
              </div>
              {links.isError ? (
                <p role="alert" className="flex items-center justify-between gap-2 p-4 text-sm">
                  تعذّر تحميل روابطك.
                  <button
                    type="button"
                    onClick={() => void links.refetch()}
                    className="font-semibold text-primary hover:underline"
                  >
                    إعادة المحاولة
                  </button>
                </p>
              ) : links.isPending ? (
                <p className="p-4 text-sm text-muted-foreground">جارٍ التحميل…</p>
              ) : items.length === 0 ? (
                <p className="p-4 text-sm leading-[1.8] text-muted-foreground">
                  لا روابط بعد. أضف رابط أعمالك ليطمئن من يحجز معك.
                </p>
              ) : (
                <ul
                  aria-label="الروابط المضافة"
                  className="flex max-h-72 flex-col gap-0.5 overflow-y-auto p-2"
                >
                  {items.map((link) => {
                    const platform = platformOf(link);
                    return (
                      <li
                        key={link.id}
                        className="flex items-center gap-2.5 rounded-lg px-2 py-1.5"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                          <PlatformIcon platform={platform} className="size-4.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold">{platform.label}</div>
                          <div
                            dir="ltr"
                            className="truncate text-end text-xs text-muted-foreground"
                          >
                            {shortUrl(link.url)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setView({ kind: 'form', link })}
                          aria-label={`تعديل رابط ${platform.label}`}
                          className={cn(iconButton, 'text-muted-foreground')}
                        >
                          <ProfileIcon d={PENCIL} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setToDelete(link)}
                          aria-label={`حذف رابط ${platform.label}`}
                          className={cn(iconButton, 'text-danger hover:bg-danger-muted')}
                        >
                          <ProfileIcon d={TRASH} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="border-t border-border p-3">
                <Button
                  variant="outline"
                  onClick={() => setView({ kind: 'form' })}
                  disabled={full || links.isPending}
                  className="w-full border-dashed"
                >
                  <ProfileIcon d={PLUS} />
                  {full ? `وصلت إلى ${MAX_LINKS} روابط` : 'أضف رابطاً جديداً'}
                </Button>
              </div>
            </>
          ) : (
            <LinkForm
              titleId={`${popoverId}-title`}
              link={view.link}
              others={items.filter((link) => link.id !== view.link?.id)}
              isSaving={addLink.isPending || updateLink.isPending}
              onBack={() => setView({ kind: 'list' })}
              onSave={(link) => void save(link, view.link)}
            />
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        risk="medium"
        iconTone="danger"
        confirmVariant="destructive"
        title={toDelete ? `حذف رابط ${platformOf(toDelete).label}؟` : ''}
        description="لن يظهر في ملفك بعد الآن."
        confirmLabel="حذف"
        pendingLabel="جارٍ الحذف…"
        isPending={deleteLink.isPending}
        onConfirm={async () => {
          if (!toDelete) return;
          const label = platformOf(toDelete).label;
          await deleteLink.mutateAsync(toDelete.id);
          toast.success('حُذف الرابط', { description: `رابط ${label} لم يعد في ملفك.` });
        }}
      />
    </div>
  );
}
