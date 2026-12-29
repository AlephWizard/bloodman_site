// Liste des pages pour Google, en français puis en anglais.
// Une nouvelle page s'ajoute dans PAGES, dans src/outils/langue.js.
import { PAGES } from '../outils/langue.js';
const pages = [...Object.values(PAGES).map((p) => p.fr), ...Object.values(PAGES).map((p) => p.en)];

export const GET = ({ site }) =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${new URL(p, site)}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
