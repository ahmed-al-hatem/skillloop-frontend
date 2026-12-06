import { Link, useParams } from 'react-router';
import { useCurrentUser } from '@/features/auth';
import { ServiceDetailsDialog } from '@/features/services';
import { ApiRequestError } from '@/shared/api/client';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { usePublicProfile } from '../api/profile.queries';
import { ProfileIcon } from '../components/ProfileIcon';
import { ProfileIdentity } from '../components/ProfileIdentity';
import { ProfileLinks } from '../components/ProfileLinks';
import { PublicReviews } from '../components/PublicReviews';
import { PublicServices } from '../components/PublicServices';
import { PublicSkills } from '../components/PublicSkills';
import { useServiceDialogParams } from '../hooks/useServiceDialogParams';

const EYE = 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z';
const card = 'rounded-[14px] border border-border bg-surface-raised p-5';
const identityCard = cn(
  card,
  'flex flex-col items-center gap-5 text-center sm:flex-row sm:flex-wrap sm:gap-6 sm:p-6 sm:text-start',
);
const aboutCard = cn(card, 'flex flex-col gap-3');
const errorCard = cn(card, 'min-h-64 justify-center');

/**
 * `/users/:id` (design `ProfilePublic`): what anyone can see of a member. Never the email or the
 * phone (PROF-07). The member viewing their own profile gets a «هكذا يرى الآخرون ملفك» banner.
 * A service opens its details (and booking) in a dialog over the profile (`?service=<id>`).
 * The design has no skills section; it follows PROF-06 in the project's card style. The grey band
 * and the links at the card's end match `/me`.
 */
export function PublicProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data: me } = useCurrentUser();
  const profile = usePublicProfile(id);
  const serviceDialog = useServiceDialogParams();

  const notFound = profile.error instanceof ApiRequestError && profile.error.status === 404;

  // Reserve a viewport before the footer, including the 67px overlap that extends the wash.
  return (
    <div className="-mb-[67px] min-h-[calc(100svh+67px)] bg-results-band bg-page-wash bg-size-[100%_560px] bg-no-repeat pb-[67px]">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 px-4 pt-6 pb-14 sm:px-8 sm:pt-7">
        <title>{`${profile.data?.fullName ?? 'الملف الشخصي'} · SkillLoop`}</title>

        {me && me.id === id && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground"
          >
            <span className="inline-flex items-center gap-2">
              <ProfileIcon d={EYE} />
              هكذا يرى الآخرون ملفك. البريد والهاتف لا يظهران هنا.
            </span>
            <Link to={ROUTES.profile} className="font-semibold text-primary hover:underline">
              العودة إلى ملفي
            </Link>
          </div>
        )}

        {profile.isPending ? (
          <div aria-busy="true" aria-label="جارٍ تحميل الملف" className="flex flex-col gap-5">
            <div className={identityCard}>
              <Skeleton className="size-24 shrink-0 rounded-full sm:size-28" />
              <div className="flex flex-col items-center gap-2 sm:items-start">
                <Skeleton className="h-8 w-40 sm:h-9" />
                <Skeleton className="h-5 w-20" />
                <Skeleton className="mt-0.5 h-5 w-52" />
              </div>
            </div>
            <div className={aboutCard}>
              <Skeleton className="h-7 w-12" />
              <Skeleton className="h-[1.9em] w-full max-w-xl" />
            </div>
            <div className="flex flex-col gap-4">
              <Skeleton className="h-7 w-20" />
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-[234px] rounded-[20px]" />
                <Skeleton className="hidden h-[234px] rounded-[20px] sm:block" />
                <Skeleton className="hidden h-[234px] rounded-[20px] lg:block" />
              </div>
            </div>
          </div>
        ) : notFound ? (
          <div
            role="alert"
            className={cn(errorCard, 'flex flex-col items-center gap-3 text-center')}
          >
            <h1 className="text-2xl font-bold">هذا الملف غير متاح</h1>
            <p className="text-muted-foreground">ربما أُغلق الحساب أو أن الرابط غير صحيح.</p>
            <Link
              to={ROUTES.skills}
              className="mt-2 inline-flex h-11 items-center rounded-[10px] bg-primary px-5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
            >
              استكشف المهارات
            </Link>
          </div>
        ) : profile.isError ? (
          <ErrorState
            error={profile.error}
            onRetry={() => void profile.refetch()}
            isRetrying={profile.isRefetching}
            className={errorCard}
          />
        ) : (
          <>
            <section aria-labelledby="public-name" className={identityCard}>
              <ProfileIdentity profile={profile.data} nameId="public-name" nameAs="h1" />
              {/* Same place as on `/me`: the card's end, dropping under the name when tight. */}
              {profile.data.links.length > 0 && (
                <div className="sm:ms-auto sm:self-start">
                  <ProfileLinks links={profile.data.links} />
                </div>
              )}
            </section>

            <section aria-labelledby="public-about" className={aboutCard}>
              <h2 id="public-about" className="text-lg font-bold">
                نبذة
              </h2>
              {profile.data.bio ? (
                <p dir="auto" className="leading-[1.9] whitespace-pre-line text-foreground/90">
                  {profile.data.bio}
                </p>
              ) : (
                <p className="text-muted-foreground">لم يكتب نبذة بعد.</p>
              )}
            </section>

            <PublicSkills categories={profile.data.categories} />
            <PublicServices
              services={profile.data.services}
              serviceHref={serviceDialog.serviceHref}
            />
            <PublicReviews userId={profile.data.id} ratingCount={profile.data.ratingCount} />
          </>
        )}

        <ServiceDetailsDialog
          serviceId={serviceDialog.serviceId}
          booking={serviceDialog.booking}
          onBook={serviceDialog.openBooking}
          onCloseBooking={serviceDialog.closeBooking}
          onClose={serviceDialog.close}
        />
      </div>
    </div>
  );
}
