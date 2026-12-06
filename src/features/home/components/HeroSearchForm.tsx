import { useId, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import arrowLeftUrl from '../assets/arrow-left.svg';
import searchUrl from '../assets/search.svg';

/** Hero search: sends the visitor to the skills page with `?q=` (empty search browses everything). */
export function HeroSearchForm() {
  const navigate = useNavigate();
  const inputId = useId();
  const [query, setQuery] = useState('');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    navigate({ pathname: ROUTES.skills, search: q ? `?${new URLSearchParams({ q })}` : '' });
  };

  return (
    <form
      role="search"
      onSubmit={onSubmit}
      // The fixed 381px field needs the xl hero column: at lg (1024px) the column is narrower
      // and the form ran into the illustration, so there it fills the column instead.
      className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center xl:w-auto"
    >
      <div className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl border border-input bg-surface ps-6 pe-2 transition-colors focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/25 xl:w-[381px] xl:flex-none">
        <label htmlFor={inputId} className="sr-only">
          ابحث عن مهارة
        </label>
        <img
          src={searchUrl}
          width={24}
          height={24}
          alt=""
          aria-hidden="true"
          className="size-6 shrink-0"
        />
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ابحث عن مهارة (برمجة، لغات،....)"
          className="h-full min-w-0 flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:outline-none"
        />
      </div>
      <button
        type="submit"
        className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 font-bold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        استكشف المهارات
        <img
          src={arrowLeftUrl}
          width={16}
          height={16}
          alt=""
          aria-hidden="true"
          className="size-4 ltr:rotate-180"
        />
      </button>
    </form>
  );
}
