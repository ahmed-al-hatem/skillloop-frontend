import { RouterProvider } from 'react-router';
import { env } from '@/config/env';
import { FirstScreenWatcher } from './FirstScreenWatcher';
import { AppProviders } from './providers';
import { router } from './router';

export type AppProps = {
  /** Set while the splash is showing: told when the first screen has its code and data. */
  onFirstScreenSettled?: () => void;
};

export function App({ onFirstScreenSettled }: AppProps) {
  const showMockBanner = import.meta.env.VITE_USE_MOCKS !== 'false' && env.USE_MOCKS;

  return (
    <AppProviders>
      <div className={showMockBanner ? '[--mock-banner-height:2.25rem]' : undefined}>
        {showMockBanner && (
          <aside
            lang="ar"
            dir="rtl"
            className="sticky top-0 z-[60] grid h-(--mock-banner-height) place-items-center bg-warning-muted px-3 text-center text-sm font-semibold text-warning"
          >
            نسخة تجريبية: البيانات لا تُحفظ
          </aside>
        )}
        <RouterProvider router={router} />
      </div>
      {onFirstScreenSettled && <FirstScreenWatcher onSettled={onFirstScreenSettled} />}
    </AppProviders>
  );
}
