import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiRequestError } from '@/shared/api/client';
import { QUERY_RETRY } from '@/shared/constants/query';
import type { LinkInput, LinkUpdate } from '../schemas/profile.schema';
import { addMyLink, deleteMyLink, getMyLinks, getPublicProfile, updateMyLink } from './profile.api';

export const profileKeys = {
  all: ['profile'] as const,
  links: () => [...profileKeys.all, 'links'] as const,
  publicProfiles: () => [...profileKeys.all, 'public'] as const,
  publicProfile: (id: string) => [...profileKeys.publicProfiles(), id] as const,
};

/** My links (`GET /me/links`). */
export function useMyLinks() {
  return useQuery({ queryKey: profileKeys.links(), queryFn: getMyLinks });
}

/** Link writes change my links and my public profile. */
function useLinkMutation<TVars>(mutationFn: (vars: TVars) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: profileKeys.links() });
      void queryClient.invalidateQueries({ queryKey: profileKeys.publicProfiles() });
    },
  });
}

/** Adds a link (`POST /me/links`). `LIMIT_REACHED` past 10. */
export function useAddMyLink() {
  return useLinkMutation((body: LinkInput) => addMyLink(body));
}

/** Edits a link (`PATCH /me/links/{id}`). */
export function useUpdateMyLink() {
  return useLinkMutation(({ id, body }: { id: string; body: LinkUpdate }) =>
    updateMyLink(id, body),
  );
}

/** Removes a link (`DELETE /me/links/{id}`). */
export function useDeleteMyLink() {
  return useLinkMutation((id: string) => deleteMyLink(id));
}

/** A member's public profile (`GET /users/{id}`). `NOT_FOUND` for unknown or suspended members. */
export function usePublicProfile(id: string | undefined) {
  return useQuery({
    queryKey: profileKeys.publicProfile(id ?? ''),
    queryFn: () => getPublicProfile(id ?? ''),
    enabled: Boolean(id),
    // A missing or suspended member won't appear on a retry: show «غير متاح» right away.
    retry: (failureCount, error) =>
      !(error instanceof ApiRequestError && error.status === 404) && failureCount < QUERY_RETRY,
  });
}
