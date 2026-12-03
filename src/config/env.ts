import { z } from 'zod';

const EnvSchema = z.object({
  VITE_API_URL: z.union([z.url(), z.literal('')]).optional(),
  VITE_USE_MOCKS: z.enum(['true', 'false']).optional(),
});

const parsed = EnvSchema.safeParse(import.meta.env);

if (!parsed.success) {
  throw new Error(
    `Invalid environment variables — copy .env.example to .env.\n${z.prettifyError(parsed.error)}`,
  );
}

const configuredUrl = parsed.data.VITE_API_URL || undefined;
if (!configuredUrl && !import.meta.env.DEV && parsed.data.VITE_USE_MOCKS !== 'true') {
  throw new Error('VITE_API_URL is required when mocks are not enabled.');
}

let useMocks = parsed.data.VITE_USE_MOCKS === 'true';

export function setMockMode(enabled: boolean) {
  useMocks = enabled;
}

export const env = {
  API_URL: (configuredUrl ?? `${window.location.origin}/api/v1`).replace(/\/$/, ''),
  MOCK_MODE: parsed.data.VITE_USE_MOCKS,
  HAS_API_URL: Boolean(configuredUrl),
  get USE_MOCKS() {
    return useMocks;
  },
} as const;
