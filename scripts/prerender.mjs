/*
  Dernière étape de la construction : écrit une page complète par langue, le plan du site et les textes pour les assistants IA.
  Le contenu est lisible sans JavaScript. React reprend la main au chargement.
*/
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url), ssr = new URL('../.ssr/entry-server.js', import.meta.url);
const { head, HOME, llms, llmsFull, page, urlFor } = await import(ssr), projects = JSON.parse(readFileSync(new URL('../src/projects.json', import.meta.url), 'utf8'));
/* Les styles, 10 Ko une fois compressés, voyagent avec la page : le premier affichage n'attend pas un second fichier. */
const styled = (html) => html.replace(/<link rel="stylesheet"[^>]*href="\/taha-portfolio\/([^"]+)">/g, (_, file) => `<style>${readFileSync(new URL(file, dist), 'utf8').trim()}</style>`);
const template = styled(readFileSync(new URL('index.html', dist), 'utf8')), updated = new Date().toISOString().slice(0, 10), put = (name, text) => writeFileSync(new URL(name, dist), text);
for (const mark of ['<!--seo-->', '<!--page-->', '<html lang="en">']) if (!template.includes(mark)) throw new Error(`repère absent de index.html : ${mark}`);

mkdirSync(new URL('fr/', dist), { recursive: true });
for (const lang of ['en', 'fr']) {
  const html = template.replace('<html lang="en">', `<html lang="${lang}">`).replace(/<title>.*?<\/title>\s*/, '').replace('<!--seo-->', () => head(lang, updated)).replace('<!--page-->', () => `<div id="boot" aria-hidden="true"></div>${page(lang, projects)}`);
  put(lang === 'fr' ? 'fr/index.html' : 'index.html', html);
}
const alternates = ['en', 'fr', 'x-default'].map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${urlFor(l === 'fr' ? 'fr' : 'en')}"/>`).join('');
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['en', 'fr'].map((l) => `  <url><loc>${urlFor(l)}</loc><lastmod>${updated}</lastmod>${alternates}</url>`).join('\n')}
  <url><loc>${HOME}cv/Taha-Mesbahi-Resume.pdf</loc><lastmod>${updated}</lastmod></url>
</urlset>
`);
put('llms.txt', llms()); put('llms-full.txt', llmsFull(projects));
// Mention de droits en tête du code du site. Les bibliothèques gardent leurs propres mentions.
const assets = new URL('assets_debug/', dist), notice = '/*! © Taha Mesbahi. Code et design du site : tous droits réservés, all rights reserved. https://taha-mesbahi.github.io/taha-portfolio/ tm-8f41c7d2 */\n';
for (const name of readdirSync(assets)) {
  if (name.endsWith('.map')) throw new Error(`source publiée par erreur : ${name}`);
  if (/^(index|404|robot|festive|Admin)-.*\.(js|css)$/.test(name)) { const file = new URL(name, assets); writeFileSync(file, notice + readFileSync(file, 'utf8')); }
}
rmSync(new URL('../.ssr/', import.meta.url), { recursive: true, force: true });
console.log('pages écrites : en, fr, plan du site, llms.txt');
