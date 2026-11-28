import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { SettingsUpdate } from '../schemas/settings.schema';
import { getSettings, updateSettings } from './settings.api';
import { settingsKeys } from './settings.keys';

/** Settings change rarely, so they stay fresh for 5 minutes (plan §8). */
const SETTINGS_STALE_TIME = 5 * 60_000;

export function useSettings() {
  return useQuery({
    queryKey: settingsKeys.all,
    queryFn: getSettings,
    staleTime: SETTINGS_STALE_TIME,
  });
}

/**
 * Saves the changed keys. The response is the full settings object, so it replaces the cache.
 * Errors: 400 `VALIDATION_ERROR` with `details[].field` = the setting key.
 */
export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: SettingsUpdate) => updateSettings(body),
    onSuccess: (settings) => queryClient.setQueryData(settingsKeys.all, settings),
  });
}
