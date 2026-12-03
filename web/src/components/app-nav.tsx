import { ROUTES, type RoutePath } from '../router';

export function AppNav({ current }: { current: RoutePath }) {
  return (
    <nav className="nav" aria-label="Main">
      <ul>
        {ROUTES.map((r) => (
          <li key={r.path}>
            <a href={`#${r.path}`} aria-current={r.path === current ? 'page' : undefined}>
              {r.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
