import { useRef, useState, type ChangeEvent } from 'react';
import type { Me } from '@/features/auth';
import { toApiError } from '@/shared/api/client';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Spinner } from '@/shared/components/ui/Spinner';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/lib/cn';
import { useDeleteMyPhoto, useUploadMyPhoto } from '../api/account.queries';
import { exportCrop, loadImage, type Crop } from '../lib/cropImage';
import { PHOTO_MAX_BYTES, PHOTO_TYPES } from '../schemas/account.schema';
import { PhotoCropDialog } from './PhotoCropDialog';
import { ProfileIcon } from './ProfileIcon';

const CAMERA =
  'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z';
const linkButton =
  'inline-flex min-h-7 items-center rounded-md px-2.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/** Lets «أكمل ملفك» open the photo picker. */
export const PHOTO_BUTTON_ID = 'profile-photo-button';

export type ProfilePhotoProps = {
  user: Me;
};

/**
 * The member's photo on `/me` (design `ProfileMe`): the camera button picks a JPG / PNG / WEBP
 * up to 5 MB, the crop dialog makes it square, then `PUT /me/photo`. «إزالة الصورة» asks first.
 */
export function ProfilePhoto({ user }: ProfilePhotoProps) {
  const toast = useToast();
  const upload = useUploadMyPhoto();
  const remove = useDeleteMyPhoto();
  const fileRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const hasPhoto = Boolean(user.photoUrl);

  const pick = () => fileRef.current?.click();

  const closeCrop = () => {
    if (image) URL.revokeObjectURL(image.src);
    setImage(null);
  };

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!PHOTO_TYPES.some((type) => type === file.type)) {
      toast.error('اختر صورة بصيغة JPG أو PNG أو WEBP', { description: 'لم تتغير صورتك.' });
      return;
    }
    if (file.size > PHOTO_MAX_BYTES) {
      toast.error('حجم الصورة أكبر من 5 ميغابايت', {
        description: 'اختر صورة أصغر أو صغّرها ثم أعد المحاولة.',
      });
      return;
    }
    try {
      setImage(await loadImage(file));
    } catch {
      toast.error('تعذّر فتح الصورة', { description: 'جرّب صورة أخرى.' });
    }
  };

  const save = async (crop: Crop) => {
    if (!image) return;
    try {
      await upload.mutateAsync(await exportCrop(image, crop));
      closeCrop();
      toast.success('تغيّرت صورتك', { description: 'تظهر صورتك الجديدة في ملفك وخدماتك.' });
    } catch (cause) {
      toast.error('تعذّر رفع الصورة', { description: toApiError(cause).message });
    }
  };

  return (
    <div className="flex shrink-0 flex-col items-center gap-1.5">
      <div className="relative">
        <Avatar
          name={user.fullName}
          src={user.photoUrl}
          decorative
          className="size-24 text-4xl sm:size-28 sm:text-[44px]"
        />
        {upload.isPending && (
          <span
            role="status"
            aria-label="جارٍ رفع الصورة"
            className="absolute inset-0 flex items-center justify-center rounded-full bg-background/60"
          >
            <Spinner className="size-7" />
          </span>
        )}
        <button
          id={PHOTO_BUTTON_ID}
          type="button"
          onClick={pick}
          disabled={upload.isPending}
          aria-label={hasPhoto ? 'تغيير صورتك' : 'إضافة صورة'}
          className="absolute end-0 bottom-0 flex size-10 items-center justify-center rounded-full border-3 border-surface-raised bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none disabled:opacity-60"
        >
          <ProfileIcon d={CAMERA} className="size-4.5" />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept={PHOTO_TYPES.join(',')}
          onChange={(event) => void onFile(event)}
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
        />
      </div>

      {hasPhoto ? (
        <button
          type="button"
          onClick={() => setConfirmRemove(true)}
          className={cn(linkButton, 'text-muted-foreground hover:text-foreground')}
        >
          إزالة الصورة
        </button>
      ) : (
        // Same action as the camera button, which already carries the name «إضافة صورة»: hidden
        // from screen readers and the Tab order so it isn't announced twice.
        <button
          type="button"
          onClick={pick}
          tabIndex={-1}
          aria-hidden="true"
          className={cn(linkButton, 'text-primary')}
        >
          إضافة صورة
        </button>
      )}

      {image && (
        <PhotoCropDialog
          image={image}
          isSaving={upload.isPending}
          onCancel={closeCrop}
          onSave={(crop) => void save(crop)}
        />
      )}

      <ConfirmDialog
        open={confirmRemove}
        onOpenChange={setConfirmRemove}
        risk="medium"
        iconTone="danger"
        confirmVariant="destructive"
        title="إزالة صورتك؟"
        description="سيظهر الحرف الأول من اسمك مكانها."
        confirmLabel="إزالة"
        pendingLabel="جارٍ الإزالة…"
        isPending={remove.isPending}
        onConfirm={async () => {
          await remove.mutateAsync();
          toast.success('أُزيلت صورتك', { description: 'يظهر الحرف الأول من اسمك مكانها.' });
        }}
      />
    </div>
  );
}
