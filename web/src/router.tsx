import { useEffect, useState } from 'react';
import { isInputHash } from './share/hash-codec';

export type RoutePath = '/' | '/ward-your-agent' | '/rules' | '/about';

export const ROUTES: { path: RoutePath; label: string; title: string }[] = [
  { path: '/', label: 'Graveyard', title: 'The graveyard' },
  { path: '/ward-your-agent', label: 'Ward your agent', title: 'Ward your agent' },
  { path: '/rules', label: 'Rules of the coroner', title: 'Rules of the coroner' },
  { path: '/about', label: 'About', title: 'About' },
];

/** Hash routes, because GitHub Pages cannot serve client-side paths. `#input=…` is always the graveyard. */
export function routeFromHash(hash: string): RoutePath {
  if (isInputHash(hash)) return '/';
  const path = hash.replace(/^#/, '') || '/';
  return (ROUTES.find((r) => r.path === path)?.path ?? '/') as RoutePath;
}

export function useRoute(): RoutePath {
  const [route, setRoute] = useState<RoutePath>(() => routeFromHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(routeFromHash(window.location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
