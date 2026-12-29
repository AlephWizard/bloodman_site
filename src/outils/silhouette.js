// Arthur, une silhouette articulée dessinée et animée par le calcul, sans image.
// 1. le corps, 2. les poses, 3. la course, 4. le film du saut.
// Les angles sont en degrés. 0 veut dire « vers le bas », un angle positif va vers l'avant (la droite).
// Le sol est à y = 0 et Arthur mesure environ 100 unités.

const rad = (a) => (a * Math.PI) / 180;
const vers = ([x, y], angle, longueur) => [x + Math.sin(rad(angle)) * longueur, y + Math.cos(rad(angle)) * longueur];
const borner = (v) => Math.min(1, Math.max(0, v));
const doux = (v) => { const t = borner(v); return t * t * (3 - 2 * t); };
const entre = (a, b, t) => a + (b - a) * t;

/* ---------- 1. Le corps ---------- */

// Contour fermé et arrondi qui passe par tous les points
const contour = (points) => {
  const n = points.length;
  const f = (v) => v.toFixed(1);
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [points[(i + n - 1) % n], points[i], points[(i + 1) % n], points[(i + 2) % n]];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return `${d}Z`;
};

// Un membre suit un os. Le profil donne [position sur l'os, épaisseur devant, épaisseur derrière].
const membre = (depart, angle, longueur, profil) => {
  const [dx, dy] = [Math.sin(rad(angle)), Math.cos(rad(angle))];
  const point = (t, ecart) => [depart[0] + dx * longueur * t + dy * ecart, depart[1] + dy * longueur * t - dx * ecart];
  return contour([...profil.map(([t, devant]) => point(t, devant)), ...profil.toReversed().map(([t, , derriere]) => point(t, -derriere))]);
};

const CUISSE = [[-0.16, 2.6, 3.6], [0, 5.4, 6.2], [0.3, 6, 5.6], [0.65, 4.7, 4.3], [0.92, 3.7, 3.2], [1.06, 2.9, 2.2]];
const MOLLET = [[-0.07, 2.4, 2], [0.05, 3.4, 3], [0.28, 2.7, 4.7], [0.5, 2.2, 3.9], [0.78, 1.7, 2], [1.02, 1.7, 1.9]];
const BRAS = [[-0.2, 1.8, 2], [0, 4, 4], [0.28, 3.9, 3.7], [0.6, 3, 3.1], [0.92, 2.4, 2.6], [1.08, 1.6, 1.8]];
const AVANT_BRAS = [[-0.09, 1.7, 1.6], [0.08, 2.7, 2.5], [0.3, 2.9, 2.5], [0.7, 1.9, 1.8], [1, 1.5, 1.5]];
const MAIN = [[-0.1, 1.3, 1.3], [0.25, 2.5, 1.7], [0.6, 2.7, 2.1], [0.95, 1.6, 1.8]];
// Le buste monte des hanches au cou. Ici, « devant » est la colonne de droite.
const BUSTE = [[-0.14, 4, 3], [0, 6.6, 5.2], [0.18, 5.6, 5.4], [0.42, 4.4, 5.1], [0.68, 6, 7.1], [0.86, 6.1, 6.2], [0.97, 3.9, 3.6], [1.08, 2.8, 2.5]];
// Profil du visage tourné vers la droite, autour du centre du crâne
const TETE = [[-3, 11], [-3.6, 6], [-5.6, 2.8], [-6.7, -1.2], [-5.2, -5.8], [-0.8, -7.8], [3.6, -6.8], [5.6, -3.6], [5.6, -1.2], [7.6, 1.5], [6, 2.3], [6.3, 4], [5.9, 6.3], [3.6, 7.3], [2, 8.2], [2.4, 11]];
// Mèches rejetées en arrière
const CHEVEUX = [[6, -4.5], [5, -8.6], [0.5, -10.4], [-5, -9.6], [-10.5, -9.4], [-8.4, -6], [-11.6, -3.4], [-8, -1.4], [-9.8, 2.6], [-5.6, 3], [-3, -1], [1, -5]];
// Le pied à plat, depuis la cheville
const PIED = [[-1.7, -1.6], [1.9, -1.4], [4.8, 0.9], [8.6, 2], [9.8, 3.2], [8.6, 3.9], [4, 3.7], [-1.6, 3.9], [-3, 2.6]];

const tourner = (points, [cx, cy], angle) => {
  const [c, s] = [Math.cos(rad(angle)), Math.sin(rad(angle))];
  return points.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
};

// Les morceaux de la silhouette, dans l'ordre où ils sont posés
export const MORCEAUX = ['bras2', 'avantBras2', 'main2', 'cuisse2', 'mollet2', 'pied2', 'buste', 'tete', 'cheveux', 'cuisse1', 'mollet1', 'pied1', 'bras1', 'avantBras1', 'main1'];

// Transforme une pose en tracés SVG. Sans hauteur donnée, le point le plus bas touche le sol.
export const dessiner = (pose, hauteur) => {
  const [buste, cuisse1, genou1, cuisse2, genou2, bras1, coude1, bras2, coude2, pied1, pied2] = pose;
  // Les épaules et les hanches tournent un peu, à l'opposé les unes des autres
  const vrille = Math.max(-3, Math.min(3, (bras1 - bras2) / 45));
  const jambes = [[cuisse1, genou1, pied1, -vrille / 2], [cuisse2, genou2, pied2, vrille / 2]].map(([c, g, p, decalage]) => {
    const hanche = [decalage, 0];
    const genou = vers(hanche, c, 24);
    const cheville = vers(genou, c - g, 23.5);
    return { hanche, genou, cheville, c, g, pied: tourner(PIED, cheville, p) };
  });
  const sol = hauteur ?? Math.max(...jambes.flatMap((j) => j.pied.map((p) => p[1])));
  const y = -sol; // tout le corps est posé à cette hauteur
  const poser = ([a, b]) => [a, b + y];
  const haut = 180 - buste;
  const cou = vers([0, 0], haut, 33);
  const epaule = vers([0, 0], haut, 28.5);
  const crane = vers(cou, 180 - buste * 0.55, 11);
  const d = { buste: membre(poser([0, 0]), haut, 33, BUSTE), tete: contour(tourner(TETE, poser(crane), buste * 0.35)), cheveux: contour(tourner(CHEVEUX, poser(crane), buste * 0.35)) };
  const mains = [];
  [[bras1, coude1, vrille], [bras2, coude2, -vrille]].forEach(([b, c, decalage], i) => {
    const depart = [epaule[0] + decalage, epaule[1]];
    const coude = vers(depart, b, 16.5);
    const poignet = vers(coude, b + c, 14.5);
    d[`bras${i + 1}`] = membre(poser(depart), b, 16.5, BRAS);
    d[`avantBras${i + 1}`] = membre(poser(coude), b + c, 14.5, AVANT_BRAS);
    d[`main${i + 1}`] = membre(poser(poignet), b + c + 8, 6, MAIN);
    mains.push(vers(poignet, b + c + 8, 4));
  });
  jambes.forEach((j, i) => {
    d[`cuisse${i + 1}`] = membre(poser(j.hanche), j.c, 24, CUISSE);
    d[`mollet${i + 1}`] = membre(poser(j.genou), j.c - j.g, 23.5, MOLLET);
    d[`pied${i + 1}`] = contour(j.pied.map(poser));
  });
  return { traces: d, hanche: sol, mains };
};

/* ---------- 2. Les poses ---------- */

// buste, cuisse 1, genou 1, cuisse 2, genou 2, bras 1, coude 1, bras 2, coude 2, pied 1, pied 2
// L'angle du pied est celui de la semelle. 0 est à plat, positif pointe vers le bas.
export const POSES = {
  debout: [1, 5, 4, -5, 4, -8, 20, 8, 24, 0, 0],
  regarde: [16, 10, 14, -8, 8, 24, 30, -14, 34, 0, 0],
  pret: [36, 56, 66, -16, 40, -54, 82, 44, 92, 0, 44],
  recul: [-14, 40, 62, 2, 50, 62, 84, -46, 70, -14, 0],
  appel: [6, 92, 104, -40, 4, -64, 82, 98, 72, 14, 68],
  vol: [17, 94, 20, -68, 36, -78, 34, 122, 16, -42, 112],
  descente: [32, 88, 26, 62, 34, 92, 18, 70, 26, -44, -16],
  reception: [56, 106, 132, 82, 122, -64, 18, -42, 22, 0, 10],
  frein: [-16, 46, 10, 8, 34, 52, 50, -52, 52, -16, 0],
  elanJoie: [20, 40, 62, 22, 56, -36, 60, -24, 50, 0, 0],
  joie: [-8, 6, 4, -9, 8, 168, 12, -34, 74, 0, 6],
  sautJoie: [-10, 34, 84, -24, 66, 172, 10, -40, 80, 50, 90],
  tend: [34, 48, 50, -30, 64, 128, 6, 112, 10, 10, 90],
  accroche: [12, 4, 22, -22, 34, 142, 14, 148, 8, 60, 80],
  accroche2: [16, 34, 84, -34, 24, 140, 18, 148, 8, 80, 88],
  accroche3: [16, -34, 24, 34, 84, 146, 10, 148, 8, 88, 80],
  uneMain: [2, 8, 34, -30, 26, -52, 30, 150, 8, 60, 88],
  chute1: [-6, 72, 64, -14, 52, 150, 30, -84, 30, 20, 70],
  chute2: [8, -8, 58, 78, 58, -96, 26, 134, 36, 70, 10],
};

export const melanger = (a, b, t) => { const u = doux(t); return a.map((v, i) => entre(v, b[i], u)); };

// Passe d'une pose à l'autre. Chaque étape est [moment, pose].
const enchainer = (etapes, t) => {
  const i = etapes.findIndex((e) => e[0] > t);
  if (i === 0) return etapes[0][1];
  if (i < 0) return etapes.at(-1)[1];
  const [[t0, p0], [t1, p1]] = [etapes[i - 1], etapes[i]];
  return melanger(p0, p1, (t - t0) / (t1 - t0));
};

/* ---------- 3. La course ---------- */

// Une foulée pour une jambe. [moment, cuisse, genou, semelle]
const FOULEE = [
  [0, 40, 22, -14], [0.09, 26, 38, 0], [0.19, 6, 38, 4], [0.29, -16, 20, 28], [0.37, -34, 9, 62], [0.47, -26, 62, 98],
  [0.58, 8, 114, 108], [0.7, 54, 116, 62], [0.8, 78, 92, 14], [0.9, 65, 48, -12], [1, 40, 22, -14],
];
// Courbe lisse qui passe par chaque étape, sans à-coup d'une foulée à la suivante
const jambe = (phase) => {
  const p = ((phase % 1) + 1) % 1;
  const i = FOULEE.findIndex((f) => f[0] > p) - 1;
  const n = FOULEE.length - 1;
  const lire = (k) => { const f = FOULEE[((k % n) + n) % n]; return [f[0] + Math.floor(k / n), ...f.slice(1)]; };
  const [a, b, c, e] = [lire(i - 1), lire(i), lire(i + 1), lire(i + 2)];
  const h = c[0] - b[0];
  const t = (p - b[0]) / h;
  return [1, 2, 3].map((k) => {
    const pente1 = ((c[k] - a[k]) / (c[0] - a[0])) * h;
    const pente2 = ((e[k] - b[k]) / (e[0] - b[0])) * h;
    return (2 * t ** 3 - 3 * t ** 2 + 1) * b[k] + (t ** 3 - 2 * t ** 2 + t) * pente1 + (3 * t ** 2 - 2 * t ** 3) * c[k] + (t ** 3 - t ** 2) * pente2;
  });
};

export const course = (phase) => {
  const [c1, g1, p1] = jambe(phase);
  const [c2, g2, p2] = jambe(phase + 0.5);
  const balance = Math.cos((phase + 0.06) * 2 * Math.PI);
  const rebond = Math.cos(phase * 4 * Math.PI) * 2.5;
  return [19 + rebond, c1, g1, c2, g2, -14 - balance * 50, 96 - balance * 14, -14 + balance * 50, 96 + balance * 14, p1, p2];
};

// Hauteur des hanches. Le pied d'appui touche le sol, puis les deux pieds décollent entre deux appuis.
const DECOLLE = 0.37;
const hauteurCourse = (phase) => {
  const q = (((phase % 0.5) + 0.5) % 0.5);
  const debut = phase - q;
  if (q < DECOLLE) return dessiner(course(phase)).hanche;
  const s = (q - DECOLLE) / (0.5 - DECOLLE);
  return entre(dessiner(course(debut + DECOLLE)).hanche, dessiner(course(debut + 0.5)).hanche, s) + 14 * s * (1 - s);
};

/* ---------- 4. Le film ---------- */

const VITESSE = 220;       // en unités par seconde
const LONGUEUR = 138;      // distance parcourue en une foulée complète
const ANTICIPATION = 0.3;  // il recule avant de partir
const GRAVITE = 620;

// Petits nuages de poussière. Chacun part à un moment et à un endroit, puis s'efface.
const poussiere = (nuages, t) => nuages.flatMap(({ quand, x, y = 0, sens = 1, tombe = 0 }) => {
  const age = (t - quand) / 0.6;
  if (age <= 0 || age >= 1) return [];
  return [0, 1, 2, 3].map((i) => ({
    x: x + sens * (4 + i * 7) * (1 - (1 - age) ** 3),
    y: y - (i % 2 ? 7 : 3) * age * (tombe ? -1 : 1) + tombe * age * age,
    rayon: (tombe ? 2.2 : 4.2 - i * 0.6) * (tombe ? 1 : 0.5 + age * 0.6),
    opacite: 0.75 * (1 - age),
  }));
});

// Renvoie la durée et une fonction qui donne l'image à un moment précis, en secondes
export const film = ({ depart, bordA, bordB, fond, reussi }) => {
  const appui = bordA - 7;
  const distance = Math.max(24, appui - depart);
  const acceleration = VITESSE / 0.4;
  const lancement = Math.min(0.4, Math.sqrt((2 * distance) / acceleration));
  const parcouru = (acceleration * lancement ** 2) / 2;
  const envol = ANTICIPATION + lancement + (distance - parcouru) / VITESSE;
  // La dernière foulée tombe juste sur le pied d'appel, au bord du vide
  const calage = DECOLLE + 0.5 - (distance / LONGUEUR);

  const courir = (t) => {
    if (t < ANTICIPATION) return { x: depart - 5 * doux(t / 0.2), pose: melanger(POSES.pret, POSES.recul, t / 0.2) };
    const u = t - ANTICIPATION;
    const x = u < lancement ? (acceleration * u * u) / 2 : parcouru + (u - lancement) * VITESSE;
    const phase = calage + x / LONGUEUR;
    const part = u / 0.2;
    const pose = melanger(POSES.recul, course(phase), part);
    return { x: depart - 5 * (1 - doux(part)) + x, pose, hanche: part < 1 ? undefined : hauteurCourse(phase) };
  };
  const dernier = courir(envol - 0.0001);
  const hautA = dernier.hanche ?? dessiner(dernier.pose).hanche;

  if (reussi) {
    const arrivee = bordB + 16;
    const vol = Math.min(1.15, Math.max(0.78, (arrivee - appui) / 250));
    const sommet = 48 + (vol - 0.78) * 45;
    const hautB = dessiner(POSES.descente).hanche;
    const sol = envol + vol;
    const pas = 86;
    const nuages = [
      { quand: ANTICIPATION, x: depart - 4, sens: -1 }, { quand: envol, x: appui, sens: -1 },
      { quand: sol, x: arrivee + 10 }, { quand: sol, x: arrivee + 4, sens: -1 }, { quand: sol + 0.8, x: arrivee + pas + 16 },
    ];
    const image = (t) => {
      if (t < envol) return courir(t);
      if (t < sol) {
        const u = (t - envol) / vol;
        const s = u + (0.3 * Math.sin(2 * Math.PI * u)) / (2 * Math.PI); // le temps ralentit un peu au sommet
        const pose = enchainer([[0, dernier.pose], [0.16, POSES.appel], [0.42, POSES.vol], [0.58, POSES.vol], [0.95, POSES.descente]], u);
        return { x: entre(appui, arrivee, s), pose, hanche: entre(hautA, hautB, s) + 4 * sommet * s * (1 - s) };
      }
      const r = t - sol;
      // Il s'écrase, repart en deux foulées, freine, puis saute de joie
      const freinage = 1 - (1 - borner((r - 0.1) / 0.95)) ** 2;
      const x = arrivee + 12 * borner(r / 0.1) + pas * freinage;
      const foulees = course(0.62 + (pas * freinage) / 104);
      if (r < 0.62) return { x, pose: enchainer([[0, POSES.descente], [0.1, POSES.reception], [0.16, POSES.reception], [0.42, foulees]], r) };
      const pose = enchainer([[0.62, foulees], [0.86, POSES.frein], [1.12, POSES.debout], [1.3, POSES.elanJoie], [1.42, POSES.sautJoie], [1.62, POSES.sautJoie], [1.78, POSES.elanJoie], [2.05, POSES.joie]], r);
      const bond = borner((r - 1.38) / 0.36);
      return { x, pose, hanche: dessiner(pose).hanche + 4 * 17 * bond * (1 - bond) };
    };
    return { duree: sol + 2.1, image: (t) => ({ ...image(t), nuages: poussiere(nuages, t) }) };
  }

  // Raté. Il s'accroche au bord, pédale dans le vide, lâche une main, puis tombe.
  const prise = [bordB + 3, 1];
  // Place des hanches pour que la main reste sur le bord
  const suspendu = (pose, main) => {
    const { mains } = dessiner(pose, 0);
    return { x: prise[0] - mains[main][0], hanche: mains[main][1] + prise[1] };
  };
  const vol = Math.min(1, Math.max(0.68, (bordB - appui) / 270));
  const tenue = 1.5;
  const lache = envol + vol + tenue;
  const suspension = (r) => enchainer([
    [0, POSES.accroche], [0.14, POSES.accroche2], [0.32, POSES.accroche3], [0.5, POSES.accroche2], [0.66, POSES.accroche3], [0.82, POSES.accroche],
    [1, POSES.uneMain], [1.18, melanger(POSES.uneMain, POSES.accroche, 0.25)], [1.32, POSES.uneMain],
  ], r);
  const debutPrise = suspendu(POSES.accroche, 1);
  const finPrise = suspendu(POSES.uneMain, 1);
  const chute = Math.sqrt((2 * (fond + 130 + Math.max(0, finPrise.hanche))) / GRAVITE);
  const nuages = [
    { quand: ANTICIPATION, x: depart - 4, sens: -1 }, { quand: envol, x: appui, sens: -1 },
    { quand: envol + vol, x: bordB, sens: -0.5, tombe: 90 }, { quand: envol + vol + 0.98, x: bordB, sens: -0.4, tombe: 90 }, { quand: lache, x: bordB, sens: -0.6, tombe: 90 },
  ];
  const image = (t) => {
    if (t < envol) return courir(t);
    if (t < envol + vol) {
      const s = (t - envol) / vol;
      const pose = enchainer([[0, dernier.pose], [0.18, POSES.appel], [0.45, POSES.vol], [0.78, POSES.tend], [1, POSES.accroche]], s);
      return { x: entre(appui, debutPrise.x, s), pose, hanche: entre(hautA, debutPrise.hanche, s * s) + 4 * 24 * s * (1 - s) };
    }
    if (t < lache) {
      const pose = suspension(t - envol - vol);
      return { pose, ...suspendu(pose, 1) };
    }
    const r = t - lache;
    const agite = melanger(POSES.chute1, POSES.chute2, (1 - Math.cos(r * 17)) / 2);
    return { x: finPrise.x - 26 * borner(r / 0.5), pose: melanger(POSES.uneMain, agite, r / 0.16), hanche: finPrise.hanche - (GRAVITE * r * r) / 2, bascule: -70 * r };
  };
  return { duree: lache + chute, image: (t) => ({ ...image(t), nuages: poussiere(nuages, t) }) };
};
