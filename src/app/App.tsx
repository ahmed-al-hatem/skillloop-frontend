import { RouterProvider } from 'react-router';
import { FirstScreenWatcher } from './FirstScreenWatcher';
import { AppProviders } from './providers';
import { router } from './router';

export type AppProps = {
  /** Set while the splash is showing: told when the first screen has its code and data. */
  onFirstScreenSettled?: () => void;
};

export function App({ onFirstScreenSettled }: AppProps) {
  return (
    <AppProviders>
      <RouterProvider router={router} />
      {onFirstScreenSettled && <FirstScreenWatcher onSettled={onFirstScreenSettled} />}
    </AppProviders>
  );
}
