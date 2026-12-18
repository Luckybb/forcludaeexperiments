// Rebuilds sitemap.xml from every folder that has an index.html (one level, plus blog posts).
import { readdirSync, existsSync, writeFileSync, statSync } from 'node:fs';
const SITE = 'https://www.bncproductions.com';
export function writeSitemap() {
  const root = new URL('./', import.meta.url);
  const today = new Date().toISOString().slice(0, 10);
  const urls = [['/', '1.0']];
  const dirs = d => readdirSync(new URL(d, root)).filter(n => !n.startsWith('.') && n !== 'node_modules' && statSync(new URL(d + n, root)).isDirectory());
  for (const n of dirs('./')) {
    if (existsSync(new URL(`./${n}/index.html`, root))) urls.push([`/${n}/`, n === 'blog' ? '0.7' : '0.8']);
    if (n === 'blog') for (const p of dirs('./blog/')) if (existsSync(new URL(`./blog/${p}/index.html`, root))) urls.push([`/blog/${p}/`, '0.6']);
  }
  writeFileSync(new URL('./sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, p]) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod><priority>${p}</priority></url>`).join('\n')}
</urlset>
`);
  return urls.length;
}
