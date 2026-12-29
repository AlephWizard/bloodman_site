import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Un fichier Markdown par livre, dans src/content/univers
const univers = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/univers' }),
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
const regles = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/regles' }),
});

export const collections = { univers, regles };
