import { EmptyState } from '@/shared/components/EmptyState';

export type PlaceholderPageProps = {
  title: string;
  description?: string;
};

/** Neutral page for a route whose screen isn't built yet, so links never hit a 404. */
export function PlaceholderPage({
  title,
  description = 'هذه الصفحة قيد الإنشاء.',
}: PlaceholderPageProps) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <title>{`${title} · SkillLoop`}</title>
      <EmptyState title={title} titleAs="h1" description={description} />
    </div>
  );
}
