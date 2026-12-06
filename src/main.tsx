import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppRoot } from '@/app/AppRoot';
import '@/styles/index.css';

/** Select a data source once at startup; feature request errors never change it. */
async function enableMocking() {
  // Use a compile-time guard so Vite can drop the entire mock dependency graph.
  if (import.meta.env.PROD && import.meta.env.VITE_USE_MOCKS !== 'true') return;

  // Loaded here, not imported at the top: it pulls in zod, and the entry chunk should stay small
  // so the splash shows as early as possible.
  const { env, setMockMode } = await import('@/config/env');
  let useMocks = env.MOCK_MODE === 'true';
  if (env.MOCK_MODE === undefined && import.meta.env.DEV) {
    useMocks = !env.HAS_API_URL;
    const host = new URL(env.API_URL).hostname;
    if (env.HAS_API_URL && ['localhost', '127.0.0.1', '[::1]'].includes(host)) {
      try {
        const response = await fetch(`${env.API_URL}/health`, {
          signal: AbortSignal.timeout(5000),
        });
        if (response.status === 404) useMocks = true;
        else if (response.ok) {
          const health: unknown = await response.json().catch(() => undefined);
          useMocks =
            typeof health !== 'object' ||
            health === null ||
            !('status' in health) ||
            health.status !== 'ok';
        }
      } catch {
        useMocks = true;
      }
    }
  }
  setMockMode(useMocks);
  if (!useMocks) return;
  const { worker } = await import('@/mocks/browser');
  // Requests without a handler go to the real API (MSW 3 name for `onUnhandledRequest`).
  await worker.start({ onUnhandledFrame: 'bypass' });
}

// The splash renders right away; the app mounts under it once the data source is ready.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppRoot boot={enableMocking()} />
  </StrictMode>,
);
