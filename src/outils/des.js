// Deux dés à dix faces en 3D, faits sur mesure et dessinés dans un <canvas>, sans bibliothèque.
// 1. la forme du dé, 2. le lancer (gravité, rebonds, frottement), 3. le dessin.
// L'unité est le rayon du dé. On regarde la table du dessus, x va vers la droite, y vers le haut, z vers nous.

const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const fois = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const scalaire = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const longueur = (a) => Math.hypot(...a);
const unite = (a) => fois(a, 1 / (longueur(a) || 1));
const auHasard = (min, max) => min + Math.random() * (max - min);

// Les rotations sont des quaternions [x, y, z, w]
const enchainer = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const rotation = (axe, angle) => [...fois(axe, Math.sin(angle / 2)), Math.cos(angle / 2)];
const tourner = (q, v) => {
  const t = fois(croix(q, v), 2);
  return plus(plus(v, t, q[3]), croix(q, t));
};

/* ---------- 1. La forme ---------- */

const PAS = Math.PI / 5;
const HAUT = 1.02; // distance entre le centre et chaque pointe
const ZIGZAG = (HAUT * (1 - Math.cos(PAS))) / (1 + Math.cos(PAS)); // garde les faces bien plates
const tour = Array.from({ length: 10 }, (_, i) => [Math.cos(i * PAS), Math.sin(i * PAS), i % 2 ? ZIGZAG : -ZIGZAG]);
const SOMMETS = [...tour, [0, 0, HAUT], [0, 0, -HAUT]];

// Dix faces en forme de cerf-volant. Deux faces opposées font toujours 9 ensemble.
const IMPAIRS = [1, 7, 3, 9, 5];
const FACES = Array.from({ length: 10 }, (_, i) => {
  const dessus = i % 2 === 0;
  const points = [dessus ? 10 : 11, (i + 9) % 10, i, (i + 1) % 10];
  if (!dessus) points.reverse();
  const pointe = SOMMETS[dessus ? 10 : 11];
  const normale = unite(croix(plus(SOMMETS[points[1]], SOMMETS[points[0]], -1), plus(SOMMETS[points[2]], SOMMETS[points[0]], -1)));
  const haut = unite(plus(pointe, SOMMETS[i], -1)); // le haut du chiffre regarde la pointe
  return {
    points, normale, haut, droite: croix(haut, normale),
    centre: plus(fois(pointe, 0.4), SOMMETS[i], 0.6),
    chiffre: dessus ? IMPAIRS[i / 2] : 9 - IMPAIRS[((i + 5) % 10) / 2],
  };
});
const faceDuDessus = (q) => FACES.reduce((m, f, i) => { const z = tourner(q, f.normale)[2]; return z > m.z ? { i, z } : m; }, { z: -2 });

// Range les chiffres sur le dé pour que le bon soit sur la face du dessus
const numeroter = (face, chiffre) => {
  const liste = FACES.map((f) => f.chiffre);
  const echanger = (a, b) => { const [i, j] = [liste.indexOf(a), liste.indexOf(b)]; [liste[i], liste[j]] = [b, a]; };
  const actuel = liste[face];
  if (actuel === chiffre) return liste;
  echanger(actuel, chiffre);
  if (actuel + chiffre !== 9) echanger(9 - actuel, 9 - chiffre);
  return liste;
};

/* ---------- 2. Le lancer ---------- */

const GRAVITE = 75;
const REBOND = 0.42;
const FROTTEMENT = 0.32;
const INERTIE = 0.36;
const DT = 1 / 240;
const IMAGES = 120; // images gardées par seconde

// Lance un seul dé vers la droite et note son trajet jusqu'à l'arrêt
const simuler = (vitesse) => {
  let p = [0, 0, auHasard(1.8, 3)];
  let v = [vitesse, 0, auHasard(-2, 5)];
  let q = rotation(unite([auHasard(-1, 1), auHasard(-1, 1), auHasard(-1, 1)]), auHasard(0, 6));
  let w = [auHasard(-6, 6), vitesse * auHasard(0.5, 0.9), auHasard(-7, 7)];
  const trajet = [];
  let calme = 0;
  for (let n = 0; n < 240 * 5 && calme < 24; n++) {
    if (n % (240 / IMAGES) === 0) trajet.push({ p, q });
    v = [v[0], v[1], v[2] - GRAVITE * DT];
    const bras = SOMMETS.map((s) => tourner(q, s));
    const touches = bras.filter((b) => p[2] + b[2] < 0.01);
    for (let passe = 0; passe < 5; passe++) {
      touches.forEach((b) => {
        const vit = plus(v, croix(w, b));
        if (vit[2] >= 0) return;
        // Le sol repousse le sommet, puis le freine
        const effet = (axe) => 1 + (longueur(croix(b, axe)) ** 2) / INERTIE;
        const choc = (-vit[2] * (passe === 0 && vit[2] < -2 ? 1 + REBOND : 1)) / effet([0, 0, 1]);
        const glisse = [vit[0], vit[1], 0];
        const g = longueur(glisse);
        let force = [0, 0, choc];
        if (g > 1e-6) force = plus(force, fois(glisse, -1 / g), Math.min(FROTTEMENT * choc, g / effet(fois(glisse, 1 / g))));
        v = plus(v, force);
        w = plus(w, croix(b, force), 1 / INERTIE);
      });
    }
    if (touches.length) { w = fois(w, 1 - 1.6 * DT); v = [v[0] * (1 - 0.8 * DT), v[1] * (1 - 0.8 * DT), v[2]]; }
    p = plus(p, v, DT);
    const tourne = longueur(w);
    if (tourne > 1e-6) q = enchainer(rotation(fois(w, 1 / tourne), tourne * DT), q);
    const bas = Math.min(...bras.map((b) => p[2] + b[2]));
    if (bas < 0) p = [p[0], p[1], p[2] - bas * 0.4];
    calme = longueur(v) < 0.9 && tourne < 0.9 ? calme + 1 : 0;
  }
  const fin = trajet.at(-1);
  const { i, z } = faceDuDessus(fin.q);
  return { trajet, face: i, pose: z, fin, distance: longueur([fin.p[0], fin.p[1], 0]) };
};

const doux = (t) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };

// Hauteur du centre quand le dé est posé bien à plat
const REPOS = scalaire(FACES[0].normale, SOMMETS[FACES[0].points[0]]);

// Prépare un trajet qui arrive depuis la direction voulue et s'arrête exactement à la place prévue
const diriger = (jet, angle, place, chiffre) => {
  const sens = rotation([0, 0, 1], angle);
  // La dernière correction pose la face bien à plat et redresse un peu le chiffre
  const q = enchainer(sens, jet.fin.q);
  const n = tourner(q, FACES[jet.face].normale);
  const axe = croix(n, [0, 0, 1]);
  const plat = rotation(unite(axe), Math.asin(Math.min(1, longueur(axe))));
  const haut = tourner(enchainer(plat, q), FACES[jet.face].haut);
  const penche = Math.atan2(-haut[0], haut[1]); // 0 quand le chiffre est droit
  const redresse = Math.max(-0.3, Math.min(0.3, penche * 0.25)) - penche;
  const total = jet.trajet.length - 1;
  const decalage = plus(place, tourner(sens, jet.fin.p), -1);
  return {
    chiffres: numeroter(jet.face, chiffre), redresse: Math.abs(redresse),
    images: jet.trajet.map((e, i) => {
      const fin = doux((i - total + 30) / 30);
      const pose = rotation(unite(axe), Math.asin(Math.min(1, longueur(axe))) * fin);
      const centre = plus(tourner(sens, e.p), decalage);
      return {
        p: [centre[0], centre[1], e.p[2] + (REPOS - e.p[2]) * fin],
        q: enchainer(rotation([0, 0, 1], redresse * doux(i / total)), enchainer(pose, enchainer(sens, e.q))),
      };
    }),
  };
};

// Prépare le lancer des deux dés. « places » donne leurs positions d'arrêt, « angle » le sens de la course,
// « dehors » dit si un point est hors de la zone visible, « recul » la distance à parcourir au minimum.
export const lancer = ({ chiffres, places, angle, recul, dehors }) => {
  const debut = performance.now();
  let vitesse = 14 + recul * 1.1;
  let choix;
  const essais = [];
  // On essaie plusieurs lancers pendant quelques millisecondes et on garde le plus beau
  for (let n = 0; n < 60 && (n < 8 || performance.now() - debut < 40); n++) {
    const jet = simuler(vitesse * auHasard(0.95, 1.05));
    if (jet.distance < recul + 1) { vitesse *= 1.08; if (n < 40) continue; }
    if (jet.pose < 0.985 && n < 40) continue; // resté en équilibre, on recommence
    essais.push(jet);
    essais.slice(0, -1).forEach((autre) => [[autre, jet], [jet, autre]].forEach((paire) => {
      const des = paire.map((j, i) => diriger(j, angle + (i ? 0.05 : -0.05), places[i], chiffres[i]));
      const suite = assembler(des, dehors);
      const note = Math.min(1.9, suite.ecart) * 4 - des[0].redresse - des[1].redresse - Math.abs(suite.duree - 1.9);
      if (!choix || note > choix.note) choix = { ...suite, note };
    }));
    if (essais.length > 5) break;
  }
  return choix;
};

// Met les deux trajets sur la même horloge et retire ce qui se passe hors de l'écran
const assembler = (des, dehors) => {
  const visibles = des.map((d) => d.images.slice(Math.max(0, d.images.findLastIndex((e) => dehors(e.p)))));
  const attente = [0, Math.round(IMAGES * 0.1)];
  const nombre = Math.max(...visibles.map((v, i) => v.length + attente[i]));
  const image = (n) => visibles.map((v, i) => (n < attente[i] ? null : { ...v[Math.min(v.length - 1, n - attente[i])], chiffres: des[i].chiffres }));
  let ecart = 9;
  for (let n = 0; n < nombre; n += 4) { const [a, b] = image(n); if (a && b) ecart = Math.min(ecart, longueur(plus(a.p, b.p, -1))); }
  return { duree: nombre / IMAGES, ecart, image: (t) => image(Math.min(nombre - 1, Math.floor(t * IMAGES))) };
};

// Les dés posés, sans mouvement
export const poser = (chiffres, places) => chiffres.map((chiffre, i) => {
  const f = FACES[0];
  const axe = croix(f.normale, [0, 0, 1]);
  const q = rotation(unite(axe), Math.asin(longueur(axe)));
  const haut = tourner(q, f.haut);
  const droit = rotation([0, 0, 1], Math.atan2(haut[0], haut[1]) + (i ? -0.22 : 0.16));
  return { p: [places[i][0], places[i][1], REPOS], q: enchainer(droit, q), chiffres: numeroter(0, chiffre) };
});

/* ---------- 3. Le dessin ---------- */

const LUMIERE = unite([-0.45, 0.6, 0.75]);
const RECUL_OEIL = 16; // plus c'est petit, plus un dé qui rebondit grossit

// Dessine un dé. « rayon » est sa taille en pixels, « dizaines » écrit 00, 10, 20 et ainsi de suite.
export const dessiner = (ctx, { p, q, chiffres }, rayon, dizaines) => {
  const [cx, cy] = [p[0] * rayon, -p[1] * rayon];
  const base = ctx.getTransform();
  // L'ombre s'éloigne et pâlit quand le dé monte
  const h = Math.max(0, p[2] - REPOS);
  const large = rayon * (1.25 + h * 0.14);
  ctx.save();
  ctx.translate(cx + rayon * (0.14 + h * 0.3), cy + rayon * (0.2 + h * 0.4));
  const ombre = ctx.createRadialGradient(0, 0, large * 0.45, 0, 0, large);
  ombre.addColorStop(0, `rgba(40, 0, 4, ${0.5 / (1 + h * 0.5)})`);
  ombre.addColorStop(1, 'rgba(40, 0, 4, 0)');
  ctx.fillStyle = ombre;
  ctx.fillRect(-large, -large, 2 * large, 2 * large);
  ctx.restore();

  const echelle = (z) => (rayon * RECUL_OEIL) / (RECUL_OEIL - z);
  const ecran = (v) => { const r = tourner(q, v); const e = echelle(p[2] + r[2]); return [cx + r[0] * e, cy - r[1] * e]; };
  const points = SOMMETS.map(ecran);
  ctx.lineJoin = 'round';
  FACES.forEach((f, i) => {
    const [a, b, c, d] = f.points.map((n) => points[n]);
    // Une face qui nous tourne le dos n'est pas dessinée
    if ((c[0] - a[0]) * (d[1] - b[1]) - (c[1] - a[1]) * (d[0] - b[0]) >= 0) return;
    const clair = Math.max(0, scalaire(tourner(q, f.normale), LUMIERE));
    const ton = Math.round(14 + 58 * clair ** 1.6);
    ctx.beginPath();
    [a, b, c, d].forEach((s, k) => (k ? ctx.lineTo(...s) : ctx.moveTo(...s)));
    ctx.closePath();
    ctx.fillStyle = `rgb(${ton}, ${ton}, ${ton - 2})`;
    ctx.strokeStyle = `rgb(${ton + 34}, ${ton + 34}, ${ton + 32})`;
    ctx.lineWidth = rayon * 0.035;
    ctx.fill();
    ctx.stroke();

    // Le chiffre est couché sur la face
    const [droite, haut] = [tourner(q, f.droite), tourner(q, f.haut)];
    const [x, y] = ecran(f.centre);
    const e = echelle(p[2]);
    ctx.save();
    ctx.transform(droite[0] * e, -droite[1] * e, -haut[0] * e, haut[1] * e, x, y);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.55 + 0.45 * clair})`;
    ctx.font = `700 ${dizaines ? 0.5 : 0.62}px Jost, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(dizaines ? `${chiffres[i]}0` : `${chiffres[i]}`, 0, dizaines ? 0.18 : 0.22);
    // Un trait sous le 6 et le 9, pour ne pas les confondre
    if (!dizaines && (chiffres[i] === 6 || chiffres[i] === 9)) ctx.fillRect(-0.15, 0.29, 0.3, 0.045);
    ctx.restore();
  });
  ctx.setTransform(base);
};
