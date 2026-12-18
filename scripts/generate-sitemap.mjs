// Writes sitemap.xml: the homepage, the About page and every app page.
// lastmod is the date of the last commit that changed the page, or today when the page has
// uncommitted changes, so search engines only see a new date when a page really changed.
import { readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const apps = JSON.parse(await readFile(path.join(root, 'data/apps.json'), 'utf8'));
const today = new Date().toISOString().slice(0, 10);
const git = args => { try { return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim(); } catch { return ''; } };
// The stylesheet link carries a content hash (?v=...), so a CSS change touches every page;
// that alone is not a content change and does not move the date.
const normalize = html => html.replace(/redesign\.css\?v=[0-9a-f]+/g, 'redesign.css');
async function lastmod(file) {
  const committed = git(['show', 'HEAD:' + file]);
  const current = await readFile(path.join(root, file), 'utf8').catch(() => '');
  if (!committed || normalize(committed.trim()) !== normalize(current.trim())) return today;
  return git(['log', '-1', '--format=%cs', '--', file]) || today;
}
const pages = [
  { url: 'https://paulcrp.com/', file: 'index.html', changefreq: 'weekly', priority: '1.0' },
  { url: 'https://paulcrp.com/about/', file: 'about/index.html', changefreq: 'monthly', priority: '0.8' },
  ...apps.map(app => ({ url: 'https://paulcrp.com/apps/' + app.slug + '/', file: 'apps/' + app.slug + '/index.html', changefreq: 'monthly', priority: '0.8' }))
];
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + (await Promise.all(pages.map(async p => ({ ...p, date: await lastmod(p.file) })))).map(p => '  <url>\n    <loc>' + p.url + '</loc>\n    <lastmod>' + p.date + '</lastmod>\n    <changefreq>' + p.changefreq + '</changefreq>\n    <priority>' + p.priority + '</priority>\n  </url>\n').join('')
  + '</urlset>\n';
await writeFile(path.join(root, 'sitemap.xml'), xml);
console.log('Wrote sitemap.xml with ' + pages.length + ' URLs.');
