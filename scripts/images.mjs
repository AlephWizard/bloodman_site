// Crée les versions légères des visuels. À lancer avec "npm run images"
// après avoir changé un fichier dans src/assets/visuels.
// sharp est déjà installé avec Astro, ce n'est pas une dépendance en plus.
import sharp from 'sharp';

const source = 'src/assets/visuels/';
const sortie = 'src/assets/images/';

// Un rectangle noir, pour masquer le texte incrusté dans une publicité.
const cache = (left, top, width, height) => ({
  input: { create: { width, height, channels: 3, background: '#020202' } },
  left,
  top,
});

const enregistrer = async (image, nom) => {
  const infos = await image.webp({ quality: 80 }).toFile(sortie + nom);
  console.log(nom, `${infos.width}x${infos.height}`, `${Math.round(infos.size / 1024)} Ko`);
};

// Grandes illustrations des univers
for (const [fichier, nom] of [
  ['cover_ghostline.jpg', 'ghostline.webp'],
  ['cover_vikings.jpg', 'ragnarok.webp'],
  ['cover_terre_mutante.jpg', 'terre-mutante.webp'],
]) {
  await enregistrer(sharp(source + fichier).resize({ width: 2400 }), nom);
}

// Manuel de base, sans les textes de la publicité
const manuel = await sharp(source + 'pub_bloodman_livret_base.jpg')
  .composite([cache(200, 200, 1200, 600), cache(200, 1480, 520, 1400), cache(800, 2700, 900, 140)])
  .toBuffer();
await enregistrer(sharp(manuel).resize({ width: 2400 }), 'bloodman.webp');

// La table des matières du livret. Le fond gris clair devient blanc, comme la page.
await enregistrer(sharp(source + 'pub_inter_livret_bloodman.jpg').resize({ width: 1800 }).linear(1.07, 0), 'table-des-matieres.webp');

// Le cœur gravé de la première page du manuel, en blanc sur fond transparent
const zone = { left: 290, top: 400, width: 380, height: 610 };
const clarte = await sharp(source + 'page_bloodman.png').extract(zone).removeAlpha().greyscale().linear(1.22, -52).raw().toBuffer();
await enregistrer(
  sharp({ create: { width: zone.width, height: zone.height, channels: 3, background: '#ffffff' } })
    .joinChannel(clarte, { raw: { width: zone.width, height: zone.height, channels: clarte.length / (zone.width * zone.height) } }),
  'coeur-blanc.webp',
);

// Image affichée quand on partage un lien du site
const partage = await sharp(manuel).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile('public/partage.jpg');
console.log('partage.jpg', `${Math.round(partage.size / 1024)} Ko`);
