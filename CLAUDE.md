# Consignes du projet Bloodman

Site de Bloodman, un jeu de rôle au D100. Réponds en français, avec des explications simples. L'auteur est à l'aise en HTML et CSS, moins en JavaScript.

## Règles de travail

- N'envoie rien sur GitHub sans l'accord de l'auteur.
- Le travail en cours va sur la branche `developpement`, qui ne publie rien. Seule `main` met le site en ligne.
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
- Renvoyer vers le Discord. Pas de page d'actualités, l'auteur intègre les nouveautés directement dans les pages.

## Choix techniques

- Astro, en site entièrement statique
- CSS classique avec des variables, sans Tailwind
- JavaScript au minimum, sans framework, avec des commentaires en français
- Règles et univers en fichiers Markdown
- Liens Amazon, Discord et réseaux regroupés dans `src/data/liens.json`
- Pas de publicité. Un lien Tipeee discret, seulement dans le pied de page
- Pas de WordPress, de base de données, de comptes ni de paiement
- Entretien le plus simple possible

## Pages

- Accueil, avec le logo animé au centre, un court texte et deux boutons tout en bas de l'écran. Pas de présentation des univers sur cette page.
- Règles, sur une seule longue page `/regles/` avec sommaire et recherche. Une section par fichier dans `src/content/regles/`, le menu mène à chaque section.
- Fiche de personnage, à remplir dans le navigateur, avec trois boutons (enregistrer, ouvrir, fiche vierge à imprimer). Le PDF vierge est la vraie fiche de l'auteur, copie de `src/assets/visuels/Bloodman_fiche_personnage.pdf`. Ne le régénère pas depuis la page, et pas de bouton « Imprimer »
- Univers, cinq bandes verticales sur toute la hauteur de l'écran, empilées sur téléphone. Un clic élargit la bande. Un fichier par livre dans `src/content/univers/`.
- Table virtuelle, avec Foundry VTT et Let's Role
- Mentions légales et page 404

Univers au lancement, soit le manuel de base, Ghostline (cyberpunk), Ragnarök (Vikings) et Terre Mutante.

Les textes des autres pages sont dans `src/textes/`. Après un changement dans `src/content.config.ts`, relance `npm run dev`.

## Version anglaise

- Le français est à la racine, l'anglais sous `/en/`, avec un bouton EN ou FR à droite du menu. Pas de redirection automatique.
- Les pages de `src/pages/en/` reprennent les pages françaises. Seuls les textes changent, il n'y a donc qu'une mise en page à modifier.
- Textes anglais dans `src/textes/en/` et `src/content/en/`, avec les mêmes noms de fichiers. Dans `src/data/`, la traduction est dans le bloc `en` de chaque ligne.
- Quand un texte ou une règle change en français, mets à jour l'anglais dans la même modification. Un nouveau titre de règle s'ajoute dans les deux langues dans `src/data/icones-titres.json`.
- Codes anglais des caractéristiques, soit MEL, RNG pour Ranged (VIS), MND (ESP), PHY, MOV (MOU), DEX (ADR), PER, SOC, KNO (SAV). Les fiches enregistrées gardent les codes français, pour s'ouvrir dans les deux langues.
- Vocabulaire, soit aptitude = talent, améliorable = upgradable, état = condition, univers = setting, MJ = GM, PNJ = NPC, PV = HP. Orthographe américaine.
- Les livres et le PDF de la fiche sont en français, la version anglaise le signale. Une note en haut des règles anglaises annonce la traduction par IA et une version anglaise des livres possible si la demande est là.

## Référencement et typographie

- Chaque page a un titre et une description pour Google, dans `titreGoogle` et `description` des fichiers de `src/textes/`
- Une nouvelle page s'ajoute aussi dans `PAGES`, dans `src/outils/langue.js`, qui remplit le plan du site et le bouton de langue
- `src/middleware.js` pose les espaces insécables et évite les mots seuls en fin de paragraphe, sur tout le site
- Les icônes sont des fichiers Font Awesome Free dans `src/icones/`, sans dépendance. Leur licence est citée dans les mentions légales.

## Design

- Suis les indications de l'auteur et montre-lui le résultat en local avant toute mise en ligne.
- Menu transparent en haut des pages sombres, puis fond blanc, logo et liens noirs dès qu'on défile
- Page de règles inspirée de la mise en page du SRD Year Zero Engine, sans ses couleurs
- Rendu moderne, adapté au téléphone, avec peu d'animations mais bien choisies
- Pages de règles sobres et rapides
- Couleurs, tailles et polices dans `src/styles/variables.css`
- Images compressées en WebP ou AVIF. Les fichiers sources lourds restent dans `src/assets/visuels/`, ignoré par Git, et `npm run images` crée les versions légères.

- Un D100 se dessine avec deux D10 (`src/icones/d100.svg`), jamais avec un D20
- Boutons partagés dans `src/styles/global.css` (classe `bouton`), coins arrondis et aplats, jamais d'effet 3D ni d'ombre, variantes `contour` et `discord`
- Accueil, le défilement plonge dans la barre du D du logo jusqu'au blanc (`Arrivee.astro`), puis la section `Commencer.astro` coupe l'écran en deux
- Le logo animé reste en noir et blanc, sans rebond ni couleur
- L'exemple de jet fait rouler deux D10 en 3D, sans bibliothèque (`src/outils/des.js`, avec la forme, le lancer et le dessin). Le hasard choisit le nombre, puis le chiffre est placé sur la face qui finit au-dessus
- L'animation d'Arthur et du précipice a été retirée à la demande de l'auteur, après plusieurs versions refusées. L'exemple de jet garde le texte, le bouton et la grille de 100 cases. Ne redessine pas Arthur sans demande.
- Ordre de l'accueil, voulu par l'auteur, soit Arrivee, Commencer, ExempleDeJet, SommaireDesRegles avec l'image de la table des matières, Communaute
- Pas d'écran blanc vide après le zoom du logo, la section suivante apparaît dans le blanc de la lettre
- La fiche s'enregistre et se rouvre dans un fichier `.json` chez le joueur, sans serveur
- Si le joueur imprime depuis son navigateur, la fiche reprend la mise en page de l'écran, en A4 paysage

## Écriture

- Style simple et agréable à lire
- Pas de phrases coupées en deux par un deux-points
- Le mélange de tutoiement et de vouvoiement est voulu, ne le corrige pas.
- N'invente et ne modifie jamais une règle du jeu. S'il manque une information, demande-la.

## Règles du jeu

- Le site publie uniquement ce qui figure dans la version publique des règles (l'ancien Google Doc). Ses sections donnent le menu Règles, voir `src/data/chapitres.json`.
- Le livret de base fait foi en cas de doute ou de contradiction, par exemple un personnage blessé a 1D4 heures à vivre. Il sert à vérifier, jamais à ajouter du contenu au site. Il ne doit pas entrer dans le dépôt.
- Conditions de soins, décision de l'auteur, la meilleure situation donne le plus gros bonus, soit idéales +10 % et confortables +5 %. Les deux noms étaient inversés dans l'ancien texte public, ne les remets pas comme avant.
- Tir au corps à corps, décision de l'auteur, simple test de VIS sans opposition. La cible touchée peut tenter une esquive en action réflexe, sans y être obligée.
- Le 29 décembre 2026, l'auteur a dicté une nouvelle version de plusieurs règles (vice, archétype, puissance, attaque surprise, états psychiques, se désengager en action automatique). Ces textes priment sur le livret, ne les remets pas comme avant.
- Le chapitre course-poursuite et véhicules a été retiré du site à sa demande.
- Exception voulue par l'auteur, le bonus d'archétype est annoncé sans pourcentage, car il varie selon l'univers. Le joueur note sa valeur sur la fiche.

## Droits

Le texte des règles publiques est partagé sous licence CC BY-NC 4.0, affichée en haut de la page Règles. Le reste garde tous droits réservés. L'éditeur est l'auteur, en auto-édition, et il cherche un éditeur (texte dans la colonne de gauche de la page Univers).

Pas de fichier LICENSE. Cette phrase figure dans le README et dans le pied de page.

© Bloodman. Tous droits réservés. Les textes, illustrations et univers présents dans ce dépôt ne peuvent pas être réutilisés sans autorisation.
