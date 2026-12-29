import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdir, readFile, writeFile } from 'node:fs/promises'; import { join } from 'node:path'; import { fileURLToPath } from 'node:url';
/* Straight apostrophes in page text become typographic ones. Tags, scripts and styles are left alone. */
const apostrophes = { name: 'apostrophes', hooks: { 'astro:build:done': async ({ dir }) => {
  const root = fileURLToPath(dir);
  for (const f of await readdir(root, { recursive: true })) {
    if (!f.endsWith('.html')) continue; const p = join(root, f); const html = await readFile(p, 'utf8');
    await writeFile(p, html.replace(/<(script|style|title)\b[\s\S]*?<\/\1>|<[^>]*>|[^<]+/g, (m) => (m[0] === '<' ? m : m.replace(/(\p{L})(?:'|&#39;|&#x27;)(?=\p{L})/gu, '$1’'))));
  } } } };
const site = (process.env.PUBLIC_SITE_URL || 'https://deposittally.com').replace(/\/$/, '');
export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [apostrophes, sitemap({ filter: (p) => !/\/(admin|thank-you)\//.test(p) })],
});
