// Typographie appliquée à toutes les pages au moment de la construction.
// - en français seulement, espace insécable avant : ; ? ! % » et après «, et entre un nombre et son unité
// - les deux derniers mots d'un paragraphe restent ensemble, pour éviter un mot seul sur sa ligne
import { defineMiddleware } from 'astro:middleware';
import { langueDe } from './outils/langue.js';

const NBSP = '\u00a0';
// Ce qu'il ne faut pas modifier : commentaires, scripts, styles, dessins, et les balises elles-mêmes
const BALISES = /(<!--[\s\S]*?-->|<(?:script|style|svg|textarea|select)\b[\s\S]*?<\/(?:script|style|svg|textarea|select)>|<[^>]*>)/;
const FIN_DE_BLOC = /^<\/(p|li|dd|dt|h[1-6]|blockquote|td)>/;

const espaces = (t) =>
  t
    .replace(/ (?=[:;?!%»])/g, NBSP)
    .replace(/« /g, `«${NBSP}`)
    .replace(/(\d) (?=(?:h|m|mètres|points?|XP|PV|SP|heures?|munitions|secondes)\b|\d{3}\b)/g, `$1${NBSP}`)
    .replace(/\b(\d) (?=à \d)/g, `$1${NBSP}`);

const mettreEnForme = (html, langue) => {
  const bouts = html.split(BALISES);
  return bouts
    .map((bout, i) => {
      if (i % 2 || !bout.trim()) return bout;
      const texte = langue === 'fr' ? espaces(bout) : bout;
      const suivante = bouts[i + 1] ?? '';
      if (!FIN_DE_BLOC.test(suivante) || texte.trim().split(/\s+/).length < 5) return texte;
      // Seulement si les deux derniers mots sont courts, sinon la ligne deviendrait trop rigide
      return texte.replace(/ (\S{1,14})(\s*)$/, `${NBSP}$1$2`);
    })
    .join('');
};

export const onRequest = defineMiddleware(async (contexte, suite) => {
  const reponse = await suite();
  if (!reponse.headers.get('content-type')?.includes('text/html')) return reponse;
  return new Response(mettreEnForme(await reponse.text(), langueDe(contexte.url)), { status: reponse.status, headers: reponse.headers });
});
