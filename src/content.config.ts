import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Un fichier Markdown par livre, dans src/content/univers.
// La version anglaise a les mêmes noms de fichiers, dans src/content/en.
const univers = (base: string) => defineCollection({
  loader: glob({ pattern: '*.md', base }),
  schema: ({ image }) =>
    z.object({
      ordre: z.number(),
      nom: z.string(),
      accroche: z.string(),
      image: image(),
      cadrage: z.string(), // partie de l'image à garder visible sur téléphone
    }),
});

// Une section des règles par fichier, dans src/content/regles.
// L'ordre et les titres sont dans src/data/chapitres.json.
const regles = (base: string) => defineCollection({
  loader: glob({ pattern: '*.md', base }),
});

export const collections = {
  univers: univers('./src/content/univers'),
  universEn: univers('./src/content/en/univers'),
  regles: regles('./src/content/regles'),
  reglesEn: regles('./src/content/en/regles'),
};
