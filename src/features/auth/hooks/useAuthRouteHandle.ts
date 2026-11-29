import { useMatches } from 'react-router';
import type { AuthRouteHandle } from '../components/AuthBrandPanel';

/** The value of `key` in the deepest matched route `handle` that sets it. */
export function useAuthRouteHandle<K extends keyof AuthRouteHandle>(key: K): AuthRouteHandle[K] {
  const matches = useMatches();
  for (let i = matches.length - 1; i >= 0; i--) {
    const value = (matches[i]?.handle as AuthRouteHandle | undefined)?.[key];
    if (value !== undefined) return value;
  }
  return undefined;
}
