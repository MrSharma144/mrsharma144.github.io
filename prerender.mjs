// Writes the finished HTML into dist, so search engines and link previews don't need JavaScript.
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { home, notFound } from './dist-ssr/prerender.js';

const replace = (html, pattern, value) => {
  if (!pattern.test(html)) throw new Error(`Not found in index.html: ${pattern}`);
  return html.replace(pattern, () => value);
};

const font = readdirSync('dist/assets').find((file) => /-latin-wght-normal-.*\.woff2$/.test(file));
if (!font) throw new Error('Font file not found');

const root = /<div id="root"><\/div>/;
const page = replace(
  readFileSync('dist/index.html', 'utf8'),
  /<\/title>/,
  `</title>\n    <link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />`,
);
writeFileSync('dist/index.html', replace(page, root, `<div id="root">${home()}</div>`));

// GitHub Pages serves 404.html for unknown addresses
let missing = replace(page, /<title>.*?<\/title>/, '<title>Page not found | Prateek Sharma</title>\n    <meta name="robots" content="noindex" />');
missing = replace(missing, /\s*<link rel="canonical".*?>/, '');
missing = replace(missing, /\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '');
writeFileSync('dist/404.html', replace(missing, root, `<div id="root">${notFound()}</div>`));

rmSync('dist-ssr', { recursive: true });
