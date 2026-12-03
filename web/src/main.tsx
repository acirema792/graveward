import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/samples.css';
import './styles/results.css';
import './styles/scene.css';
import './styles/stones.css';
import './styles/ledger.css';
import './styles/drawer.css';
import './styles/pages.css';

// Motion defaults to the user's system preference before first paint; the toggle can override it.
document.documentElement.dataset.reducedMotion = String(
  !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
);

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
