/**
 * Keeps the first item of each `id`, in order. For lists loaded page by page («عرض المزيد»):
 * if rows move between two page loads, a row the user already sees is not shown twice.
 */
export function uniqueById<T extends { id: string }>(items: readonly T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => !seen.has(item.id) && Boolean(seen.add(item.id)));
}
