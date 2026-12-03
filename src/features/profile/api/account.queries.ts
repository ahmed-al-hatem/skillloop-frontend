import { useMutation, useQueryClient } from '@tanstack/react-query';
import { meQueryKey, type Me } from '@/features/auth';
import { walletKeys } from '@/features/wallet';
import type { ChangePasswordRequest, UpdateMeRequest } from '../schemas/account.schema';
import { changePassword, deleteMyPhoto, updateMe, uploadMyPhoto } from './account.api';
import { profileKeys } from './profile.queries';

/**
 * Edits my profile (`PATCH /me`) and puts the returned `Me` in the cache. Adding a phone for
 * the first time may grant welcome points (3.5), so the wallet is refetched too.
 */
export function useUpdateMe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateMeRequest) => updateMe(body),
    onSuccess: (user) => {
      queryClient.setQueryData(meQueryKey, user);
      void queryClient.invalidateQueries({ queryKey: walletKeys.all });
      void queryClient.invalidateQueries({ queryKey: profileKeys.publicProfile(user.id) });
    },
  });
}

/** Uploads my photo (`PUT /me/photo`); the header and menu show it right away. */
export function useUploadMyPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (photo: Blob) => uploadMyPhoto(photo),
    onSuccess: (user) => {
      queryClient.setQueryData(meQueryKey, user);
      void queryClient.invalidateQueries({ queryKey: profileKeys.publicProfile(user.id) });
    },
  });
}

/** Removes my photo (`DELETE /me/photo`); the avatar falls back to the first letter. */
export function useDeleteMyPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMyPhoto,
    onSuccess: () => {
      const user = queryClient.getQueryData<Me>(meQueryKey);
      if (!user) return;
      queryClient.setQueryData(meQueryKey, { ...user, photoUrl: null });
      void queryClient.invalidateQueries({ queryKey: profileKeys.publicProfile(user.id) });
    },
  });
}

/** Changes my password (`POST /me/change-password`). Show `INVALID_CREDENTIALS` on the current field. */
export function useChangePassword() {
  return useMutation({ mutationFn: (body: ChangePasswordRequest) => changePassword(body) });
}
