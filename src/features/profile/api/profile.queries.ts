import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiRequestError } from '@/shared/api/client';
import { QUERY_RETRY } from '@/shared/constants/query';
import type { CreateVerificationRequest, LinkInput, LinkUpdate } from '../schemas/profile.schema';
import type { AddSkillRequest } from '../schemas/skill.schema';
import {
  addMyLink,
  addMySkill,
  deleteMyLink,
  deleteMySkill,
  getMyLinks,
  getMySkills,
  getMyVerification,
  getPublicProfile,
  requestVerification,
  updateMyLink,
} from './profile.api';

export const profileKeys = {
  all: ['profile'] as const,
  links: () => [...profileKeys.all, 'links'] as const,
  skills: () => [...profileKeys.all, 'skills'] as const,
  verification: () => [...profileKeys.all, 'verification'] as const,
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

/** Adds a link (`POST /me/links`). `LIMIT_REACHED` past `MAX_LINKS`. */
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

/** My verified-badge status (`GET /me/verification`). */
export function useMyVerification() {
  return useQuery({ queryKey: profileKeys.verification(), queryFn: getMyVerification });
}

/** Request errors that mean the badge status shown is out of date. */
const STALE_STATUS = ['ALREADY_EXISTS', 'BADGE_REAPPLY_TOO_SOON'];

/**
 * Requests the verified badge (`POST /me/verification`). Errors to show: `ALREADY_EXISTS`,
 * `BADGE_REAPPLY_TOO_SOON`, `EMAIL_NOT_VERIFIED`, `PHONE_REQUIRED`, `RATE_LIMITED`.
 */
export function useRequestVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateVerificationRequest) => requestVerification(body),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: profileKeys.verification() }),
    // The status changed elsewhere (a pending request, a new wait date): show the current one
    // (plan §2.1: `canRequestAt` comes from `GET /me/verification`).
    onError: (error) => {
      if (error instanceof ApiRequestError && STALE_STATUS.includes(error.code)) {
        void queryClient.invalidateQueries({ queryKey: profileKeys.verification() });
      }
    },
  });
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

/** My skills, both kinds (`GET /me/skills`). */
export function useMySkills() {
  return useQuery({ queryKey: profileKeys.skills(), queryFn: getMySkills });
}

/** Skill writes change my skills and my public profile. */
function useSkillMutation<TVars, TData>(mutationFn: (vars: TVars) => Promise<TData>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: profileKeys.skills() });
      void queryClient.invalidateQueries({ queryKey: profileKeys.publicProfiles() });
    },
  });
}

/** Adds a skill (`POST /me/skills`). */
export function useAddMySkill() {
  return useSkillMutation((body: AddSkillRequest) => addMySkill(body));
}

/** Removes a skill (`DELETE /me/skills/{id}`). */
export function useDeleteMySkill() {
  return useSkillMutation((id: string) => deleteMySkill(id));
}
