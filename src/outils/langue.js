// Tout ce qui concerne les deux langues du site.
// Le français est à la racine, l'anglais est sous /en/.
import chapitres from '../data/chapitres.json';
import caracteristiques from '../data/caracteristiques.json';

// Adresse de chaque page dans les deux langues. Une nouvelle page s'ajoute ici.
export const PAGES = {
  accueil: { fr: '/', en: '/en/' },
  regles: { fr: '/regles/', en: '/en/rules/' },
  tableVirtuelle: { fr: '/table-virtuelle/', en: '/en/virtual-tabletop/' },
  univers: { fr: '/univers/', en: '/en/settings/' },
  fiche: { fr: '/fiche-de-personnage/', en: '/en/character-sheet/' },
  mentions: { fr: '/mentions-legales/', en: '/en/legal-notice/' },
};

export const langueDe = (url) => (/^\/en(\/|$)/.test(url.pathname) ? 'en' : 'fr');

// Les adresses de la page affichée, dans les deux langues. Rien pour la page 404.
export const versionsDe = (url) => {
  const adresse = url.pathname.replace(/\/?$/, '/');
  return Object.values(PAGES).find((p) => p.fr === adresse || p.en === adresse);
};

// Lit src/textes/nom.json, ou src/textes/en/nom.json pour l'anglais
const fichiers = import.meta.glob('../textes/**/*.json', { import: 'default', eager: true });
export const textesDe = (nom, langue) => {
  const adresse = `../textes/${langue === 'en' ? 'en/' : ''}${nom}.json`;
  if (!fichiers[adresse]) throw new Error(`Il manque le fichier de textes ${adresse}`);
  return fichiers[adresse];
};

// Remplace les mots français par ceux du bloc « en » dans les fichiers de src/data
const traduire = (liste, langue) => liste.map((e) => (langue === 'en' ? { ...e, ...e.en } : e));
export const chapitresDe = (langue) => traduire(chapitres, langue);
// « cle » reste le code français, pour qu'une fiche enregistrée s'ouvre dans les deux langues
export const caracteristiquesDe = (langue) => traduire(caracteristiques, langue).map((c, i) => ({ ...c, cle: caracteristiques[i].code }));

// Noms des collections de src/content.config.ts
export const collectionDe = (nom, langue) => (langue === 'en' ? `${nom}En` : nom);
