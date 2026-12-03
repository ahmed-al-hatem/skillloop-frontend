import { useEffect, useId, useRef, useState } from 'react';
import { toApiError } from '@/shared/api/client';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/lib/cn';
import { useAddMyLink, useDeleteMyLink, useMyLinks, useUpdateMyLink } from '../api/profile.queries';
import { platformOf, shortUrl } from '../lib/linkPlatforms';
import type { Link } from '../schemas/profile.schema';
import { LinkForm } from './LinkForm';
import { PlatformIcon } from './PlatformIcon';
import { ProfileIcon } from './ProfileIcon';

const PLUS = 'M12 5v14M5 12h14';
const SLIDERS = 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4';
/** From this many links on, the button only manages them: no «+», no add field. */
const MAX_LINKS = 3;
const PENCIL = 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z';
const TRASH = 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3';
const iconButton =
  'flex size-9 items-center justify-center rounded-lg transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/** Lets «أكمل ملفك» open this editor. */
export const LINKS_BUTTON_ID = 'profile-links-button';

/**
 * «إدارة روابط التواصل» on `/me` (design `ProfileMe`): one popover that lists my links (edit,
 * delete with confirm) and, at its bottom, the field to add a link (only under `MAX_LINKS`).
 * Editing a row loads it into that same field. Esc or a click outside closes it and focus
 * returns to the button.
 */
export function SocialLinksEditor() {
  const toast = useToast();
  const popoverId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  /** The link loaded into the bottom field for editing; `null` means adding a new one. */
  const [editing, setEditing] = useState<Link | null>(null);
  /** Bumped to remount the field, which clears what was typed in it. */
  const [formSeq, setFormSeq] = useState(0);
  const [toDelete, setToDelete] = useState<Link | null>(null);
  const links = useMyLinks();
  const addLink = useAddMyLink();
  const updateLink = useUpdateMyLink();
  const deleteLink = useDeleteMyLink();
  const items = links.data ?? [];
  const canAdd = items.length < MAX_LINKS;

  const close = () => {
    setOpen(false);
    setEditing(null);
    buttonRef.current?.focus();
  };

  const resetForm = () => {
    setEditing(null);
    setFormSeq((seq) => seq + 1);
  };

  // Click outside closes (not while the delete confirm, a separate dialog, is open).
  useEffect(() => {
    if (!open || toDelete) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setEditing(null);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, toDelete]);

  const save = async (link: { name: string; url: string }) => {
    try {
      if (editing) await updateLink.mutateAsync({ id: editing.id, body: link });
      else await addLink.mutateAsync(link);
      toast.success(editing ? 'حُفظ الرابط' : 'أُضيف الرابط', {
        description: `رابط ${link.name} يظهر الآن في ملفك.`,
      });
      resetForm();
    } catch (cause) {
      const error = toApiError(cause);
      toast.error('لم يُحفظ الرابط', {
        description:
          error.code === 'LIMIT_REACHED'
            ? 'وصلت إلى الحد الأقصى من الروابط في ملفك.'
            : error.message,
      });
    }
  };

  return (
    <div
      ref={rootRef}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open && !toDelete) {
          event.stopPropagation();
          close();
        }
      }}
    >
      <button
        ref={buttonRef}
        id={LINKS_BUTTON_ID}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        aria-label="إدارة روابط التواصل"
        title="إدارة الروابط"
        className={cn(
          'flex size-11 items-center justify-center rounded-[14px] transition-colors duration-micro focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none',
          open
            ? 'bg-primary text-primary-foreground shadow-service'
            : 'bg-band text-foreground hover:bg-accent hover:text-accent-foreground',
        )}
      >
        <ProfileIcon d={canAdd ? PLUS : SLIDERS} className="size-5" />
      </button>

      {open && (
        <div
          id={popoverId}
          role="dialog"
          aria-labelledby={`${popoverId}-title`}
          className="fixed inset-x-4 top-24 z-30 rounded-[14px] border border-border bg-popover text-start text-popover-foreground shadow-lg sm:absolute sm:inset-x-auto sm:end-0 sm:top-full sm:mt-2 sm:w-[22rem]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <h2 id={`${popoverId}-title`} className="text-[15px] font-bold">
              روابط التواصل
            </h2>
            <span dir="ltr" className="font-latin text-xs text-muted-foreground">
              {items.length}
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
                  <li key={link.id} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                      <PlatformIcon platform={platform} className="size-4.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold">{platform.label}</div>
                      <div dir="ltr" className="truncate text-end text-xs text-muted-foreground">
                        {shortUrl(link.url)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(link);
                        setFormSeq((seq) => seq + 1);
                      }}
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

          {canAdd || editing ? (
            <div className="border-t border-border">
              <LinkForm
                key={`${editing?.id ?? 'new'}-${formSeq}`}
                link={editing ?? undefined}
                others={items.filter((link) => link.id !== editing?.id)}
                isSaving={addLink.isPending || updateLink.isPending}
                onCancel={resetForm}
                onSave={(link) => void save(link)}
              />
            </div>
          ) : (
            <p className="border-t border-border p-4 text-xs text-muted-foreground">
              وصلت إلى الحد الأقصى ({MAX_LINKS} روابط). احذف رابطاً لتضيف غيره.
            </p>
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
        confirmLabel="حذف الرابط"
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
