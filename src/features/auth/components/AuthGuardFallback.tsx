import { Spinner } from '@/shared/components/ui/Spinner';
import { authStrings } from '../auth.strings';

/** Shown while a guard waits for `GET /me`. */
export function AuthGuardFallback() {
  return (
    <div className="flex min-h-[50dvh] items-center justify-center text-primary">
      <Spinner label={authStrings.common.loading} />
    </div>
  );
}
