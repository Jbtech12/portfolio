// Writes a finished HTML file for every route, so search engines and link
// previews see each page's real title, description, canonical URL and text
// without running JavaScript. Runs after the client and server builds.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const { render, routes } = await import(pathToFileURL(path.join(root, 'dist-server/entry-server.js')).href);

// React 19 puts the page's <title>, <meta> and <link> tags at the start of
// its output. Move that run into <head>, marked so main.jsx can drop them
// before React renders its own copies in the browser.
const HEAD_TAGS = /^(?:<title>[\s\S]*?<\/title>|<meta [^>]*\/>|<link [^>]*\/>)+/;

for (const url of routes) {
  const rendered = render(url);
  const headMatch = rendered.match(HEAD_TAGS);
  if (!headMatch || !headMatch[0].includes('<title>')) {
    throw new Error(`Prerender found no <title> for ${url}`);
  }
  const head = headMatch[0].replace(/<(title|meta|link) /g, '<$1 data-prerender ').replace(/<title>/, '<title data-prerender>');
  // Lazy, browser-only parts (the 3D visuals) can't render here; React
  // leaves a <template> note with a build-path stack trace in their place.
  // The browser renders the page fresh, so drop the note.
  const body = rendered.slice(headMatch[0].length).replace(/<template data-msg="[^"]*"[^>]*><\/template>/g, '');
  const page = template
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  const file = url === '/' ? path.join(dist, 'index.html') : path.join(dist, url, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page);
  console.log(`prerendered ${url}`);
}

// Sitemap built from the same route list, so new case studies are never missed.
const SITE = 'https://www.jubriltoheeb70.com';
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((url) => `  <url><loc>${SITE}${url}</loc><priority>${url === '/' ? '1.0' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);
console.log(`sitemap.xml: ${routes.length} pages`);

fs.rmSync(path.join(root, 'dist-server'), { recursive: true, force: true });
