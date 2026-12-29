import { defineConfig } from 'astro/config';

// Le site est à la racine du domaine, il n'y a donc pas de réglage "base".
export default defineConfig({
  site: 'https://bloodman.fr',
  output: 'static',
});
