const LEGACY_ACCESS_KEY = 'skillloop.accessToken';
const REFRESH_KEY = 'skillloop.refreshToken';

let accessToken: string | null = null;

/** Access tokens live in memory. Only the refresh token survives a page reload. */
export const tokenStorage = {
  get: () => accessToken,
  set: (token: string) => {
    accessToken = token;
  },
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  removeLegacyAccess: () => localStorage.removeItem(LEGACY_ACCESS_KEY),
  /** Saves both tokens after login or a refresh (the refresh token rotates every time). */
  setTokens: (tokens: { accessToken: string; refreshToken: string }) => {
    localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
    accessToken = tokens.accessToken;
  },
  clear: () => {
    accessToken = null;
    localStorage.removeItem(LEGACY_ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};
