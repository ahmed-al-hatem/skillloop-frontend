/** Query keys. Every admin key starts with `'admin'` so logout can drop them all at once. */
export const settingsKeys = {
  all: ['admin', 'settings'] as const,
};
