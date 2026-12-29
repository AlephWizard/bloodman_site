# Consignes du projet Bloodman

Site de Bloodman, un jeu de rôle au D100. Réponds en français, avec des explications simples. L'auteur est à l'aise en HTML et CSS, moins en JavaScript.

## Règles de travail

- N'envoie rien sur GitHub sans l'accord de l'auteur.
- Avance une étape à la fois et préviens si quelque chose bloque.
- Demande avant d'ajouter une dépendance.
- Les commits utilisent l'adresse GitHub en noreply, jamais une adresse personnelle.

## Dépôt et adresse

- Dépôt https://github.com/AlephWizard/bloodman_site
- Adresse du site https://bloodman.fr
- Hébergement sur GitHub Pages, mise en ligne avec GitHub Actions
- Astro est configuré pour https://bloodman.fr, sans réglage `base`
- Le dépôt local reste hors de OneDrive
- Le dépôt est public. N'y mets jamais de mot de passe, de clé, d'adresse personnelle, de manuel complet ni de PDF payant.

## Déjà fait, n'y touche pas

- Dans GitHub Pages, la source est réglée sur GitHub Actions et le domaine bloodman.fr est enregistré.
- Chez OVH, les DNS pointent vers GitHub. La mise à jour peut prendre jusqu'à 24 heures.
- Ni FTP ni hébergement OVH.

## But du site

- Donner un accès libre aux règles
- Présenter les univers, avec un lien vers les livres vendus sur Amazon
- Partager des actualités et renvoyer vers le Discord

## Choix techniques

- Astro, en site entièrement statique
- CSS classique avec des variables, sans Tailwind
- JavaScript au minimum, sans framework, avec des commentaires en français
- Règles, univers et articles en fichiers Markdown
- Liens Amazon, Discord et réseaux regroupés dans `src/data/liens.json`
- Pas de WordPress, de base de données, de comptes ni de paiement
- Entretien le plus simple possible

## Pages

Accueil, Découvrir, Règles par chapitres avec sommaire, Univers avec une page par livre, Ressources, Actualités, Mentions légales.

Univers au lancement, soit le manuel de base, Ghostline (cyberpunk), Ragnarök (Vikings) et Terre Mutante.

## Design

- L'auteur dessine la maquette dans Figma, suis-la fidèlement. N'invente pas le design à sa place.
- Rendu moderne, adapté au téléphone, avec peu d'animations mais bien choisies
- Pages de règles sobres et rapides
- Images compressées en WebP ou AVIF

## Écriture

- Style simple et agréable à lire
- Pas de phrases coupées en deux par un deux-points
- Le mélange de tutoiement et de vouvoiement est voulu, ne le corrige pas.
- N'invente et ne modifie jamais une règle du jeu. S'il manque une information, demande-la.

## Droits

Pas de fichier LICENSE. Cette phrase figure dans le README et dans le pied de page.

© Bloodman. Tous droits réservés. Les textes, illustrations et univers présents dans ce dépôt ne peuvent pas être réutilisés sans autorisation.
