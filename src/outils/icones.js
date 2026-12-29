// Lit les fichiers de src/icones. Pour ajouter une icône, dépose son SVG dans ce dossier.
const fichiers = import.meta.glob('../icones/*.svg', { query: '?raw', import: 'default', eager: true });

export const icone = (nom) => {
  const svg = fichiers[`../icones/${nom}.svg`];
  if (!svg) throw new Error(`L'icône ${nom} n'existe pas dans src/icones`);
  return svg.replace(/<!--.*?-->/s, '').replace('<svg', '<svg class="icone" aria-hidden="true"');
};

// Dessin de chaque dé, dans un carré de 24 par 24
const DES = {
  4: 'M12 3 22 20H2zM12 3v17',
  6: 'M12 2 21 7v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  8: 'M12 2 21 12 12 22 3 12zM3 12l9 3 9-3M12 2v13',
  10: 'M12 2 22 11v3L12 22 2 14v-3zM12 2 7 13l5 3 5-3zM2 14l5-1M22 14l-5-1M12 16v6',
  12: 'M12 2 20 5l3 7-3 7-8 3-8-3-3-7 3-7zM12 7l5 4-2 6H9l-2-6zM12 2v5M22 11h-5M2 11h5M9 17l-3 3M15 17l3 3',
  20: 'M12 2 21 7v10l-9 5-9-5V7zM12 6l6 10H6zM12 2v4M3 7l9-1 9 1M3 17l3-1M21 17l-3-1M12 22l-6-6M12 22l6-6M3 7l3 9M21 7l-3 9',
};
// Le D100 se lance avec deux D10, il a donc deux dés côte à côte
const DEUX_D10 = `<svg class="double" viewBox="0 0 44 24" aria-hidden="true"><path d="${DES[10]}"/><path transform="translate(21)" d="${DES[10]}"/></svg>`;

// Ajoute le dessin du dé devant chaque 1D4, 1D6, 1D100…
const dessinerDes = (texte) =>
  texte.replace(/\b[12]D(100|20|12|10|8|6|4)\b/g, (jet, faces) => {
    const dessin = faces === '100' ? DEUX_D10 : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${DES[faces]}"/></svg>`;
    return `<span class="de">${dessin}${jet}</span>`;
  });

// Prépare le texte d'une section des règles
export const enrichir = (html, iconesTitres) =>
  html
    // « Terme : explication » (ou « Term: explanation » en anglais) devient un terme en gras, avec l'explication dessous
    .replace(/<p><strong>([^<]+)<\/strong> ?: (.)/g, (_, terme, lettre) => `<p class="definition"><strong>${terme}</strong>${lettre.toUpperCase()}`)
    // Une icône devant les titres listés dans src/data/icones-titres.json
    .replace(/(<h3[^>]*>)(.*?)(<\/h3>)/g, (tout, debut, titre, fin) => {
      const nom = iconesTitres[titre.replace(/&#39;|&#x27;|’/g, "'")];
      return nom ? debut + icone(nom) + titre + fin : tout;
    })
    // Les dés, seulement dans le texte et jamais dans les balises
    .split(/(<[^>]+>)/).map((bout, i) => (i % 2 ? bout : dessinerDes(bout))).join('');
