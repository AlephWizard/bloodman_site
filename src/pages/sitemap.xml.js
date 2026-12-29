// Liste des pages pour Google. Ajoute ici l'adresse d'une nouvelle page.
const pages = ['/', '/regles/', '/fiche-de-personnage/', '/univers/', '/table-virtuelle/', '/mentions-legales/'];

export const GET = ({ site }) =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${new URL(p, site)}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
