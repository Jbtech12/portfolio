// Server entry used only by scripts/prerender.mjs at build time.
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { HelmetProvider } from 'react-helmet-async';
import App from './App.jsx';
import { PROJECT_ORDER } from './data/projectOrder';

export const routes = ['/', '/about', ...PROJECT_ORDER.map((id) => `/case-study/${id}`)];

// React 19 renders <Helmet>'s <title>, <meta> and <link> tags itself and
// places them at the start of the output; prerender.mjs moves them into <head>.
export function render(url) {
  return renderToString(
    <StrictMode>
      <HelmetProvider>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </HelmetProvider>
    </StrictMode>
  );
}
