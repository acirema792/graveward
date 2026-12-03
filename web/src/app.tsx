import { useEffect, type ReactElement } from 'react';
import { AppNav } from './components/app-nav';
import { MotionToggle, useReducedMotion } from './components/motion-toggle';
import { AboutPage } from './pages/about';
import { GraveyardPage } from './pages/graveyard';
import { RulesPage } from './pages/rules-of-the-coroner';
import { WardYourAgentPage } from './pages/ward-your-agent';
import { ROUTES, useRoute, type RoutePath } from './router';

const PAGES: Record<RoutePath, () => ReactElement> = {
  '/': () => <GraveyardPage />,
  '/ward-your-agent': () => <WardYourAgentPage />,
  '/rules': () => <RulesPage />,
  '/about': () => <AboutPage />,
};

export function App() {
  const route = useRoute();
  const [reduced, setReduced] = useReducedMotion();

  // On navigation, set the title and move focus to the page heading so screen readers announce it.
  useEffect(() => {
    const title = ROUTES.find((r) => r.path === route)?.title ?? '';
    document.title =
      route === '/' ? 'Graveward: how haunted is your node_modules?' : `${title} · Graveward`;
    document.getElementById('page-title')?.focus({ preventScroll: true });
  }, [route]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="sky" aria-hidden="true" />
      <header className="site-header">
        <a className="wordmark" href="#/" aria-label="Graveward, home">
          <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">
            <path d="M6 29V14a10 10 0 0 1 20 0v15z" className="mark-stone" />
            <path d="M16 11v10M11.5 15.5h9" className="mark-cross" />
          </svg>
          <span>Graveward</span>
        </a>
        <AppNav current={route} />
        <MotionToggle reduced={reduced} onChange={setReduced} />
      </header>
      <main id="main" tabIndex={-1}>
        {PAGES[route]()}
      </main>
      <footer className="site-footer">
        <p>
          Graveward is free and open source. Verdicts are produced by fixed rules over public data
          (deps.dev, npm, OSV); they are evidence, not accusations.
        </p>
      </footer>
    </>
  );
}
