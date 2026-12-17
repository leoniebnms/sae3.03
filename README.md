# Achetée. Oubliée. Jetée.

Site one-page de sensibilisation au gaspillage alimentaire (cible : 18-25 ans).
SAÉ 3.Crea.03 – Charline Gautier & Léonie Beau-Nimis – BUT MMI2, IUT du Limousin.

## Lancer le site

- En local : ouvrir le dossier avec un petit serveur (ex. extension *Live Server* de VS Code, ou `python3 -m http.server`), puis aller sur `index.html`.
- GitHub Pages : pousser le dossier tel quel sur le dépôt, puis *Settings → Pages → Deploy from branch → main / root*.

Tout est autonome : GSAP 3.12.5 + ScrollTrigger sont dans `js/vendor/`, les polices (Lexend, Candal, Caveat) dans `fonts/`. Aucun appel externe.

## Arborescence

```
index.html
css/style.css
js/main.js          → toutes les animations et interactions
js/vendor/          → gsap.min.js, ScrollTrigger.min.js
img/                → illustrations exportées du fichier .ai (WebP transparents)
fonts/              → polices auto-hébergées
```

## Tableau de correspondance des 14 sections

| # | Déjà présent | Animé | Déclenchement | Ordre | Résultat |
|---|---|---|---|---|---|
| 1 | Frigo fermé, textes | Frigo, porte (3D), lumière | Scroll, section épinglée (scrub) | Secousse + porte entrouverte → pivot → porte grande ouverte avec rebond, lumière intérieure | Reste au-dessus du sol ; se referme quand on remonte |
| 2 | Titre, tomate repère | Cartes questions, réponses | Clic | Q1 → Q2 → Q3 → profil | Défilement vertical interne ; scroll bloqué tant que le quiz n'est pas fini |
| 3 | Fond, textes | Podium, personnage, tomate + bulle | Scroll, section épinglée (scrub) | Podium (bas) → personnage (bas) → tomate en popup | Personnage, marche et textes selon le profil |
| 4 | Titre, décor | Tomate + bulle | Scroll (scrub) | Popup zoom + rebond | — |
| 5 | Fond, phrase | 28 sacs, titre, tomate | Scroll épinglé (scrub) | Sacs qui tombent du ciel un par un → titre du haut + rebond → tomate | Montagne construite sac après sac |
| 6 | Titre « =25Kg/An/Français » | Tomate, 250 éléments, ticket | Scroll épinglé (scrub) | Tomate → 250 éléments (gauche → droite, ligne par ligne) → ticket | — |
| 7 | Tout | 100 fenêtres | Curseur (input range 0 → 43) | Ordre aléatoire (toujours le même) | 43 fenêtres jaunes à 43 %, éteintes dans l'ordre inverse |
| 7→8 | Immeuble | Caméra | Scroll (scrub) | Dézoom sur le même immeuble | Continuité visuelle (fenêtres toujours allumées) |
| 8 | Immeuble à gauche | Composition horizontale | Scroll vertical → mouvement horizontal | Consommation → Distribution → Transformation → Production | Mobile : une étape par écran |
| 9 | Podium, titre | Tomate, immeuble, voiture, texte | Scroll épinglé avec crans (snap) : un cran = un élément | Tomate → immeuble → voiture (rebond) → texte | Podium immobile |
| 10 | Tout | 2 étiquettes | Clic | Retournement 3D aller/retour | « Encore bon » vert / « Plus bon » rouge |
| 11 | Tout | Aliments, cases | Clic | Saut en arc → caddie (rebond) → case cochée | Ajout unique, l'aliment reste dans le caddie |
| 12 | Illustrations | Textes | Scroll (scrub) | Titre → texte → bulle | Montée + opacité |
| 13 | Frigo, titre | Tomate + bulle | Scroll (scrub) | Popup | — |
| 14 | Titre, textes | Assiette + bulle | Scroll (scrub) | Popup doux | Conclusion |

## Accessibilité / technique

- `prefers-reduced-motion` : les mouvements deviennent des coupes nettes ou des fondus courts ; les interactions restent identiques.
- Toutes les animations sont pilotées par le scroll (scrub) et réversibles ; seules les interactions (quiz, curseur, étiquettes, caddie) se font au clic ou au glissé.
- Interactions au clic indépendantes du scroll, utilisables au clavier (boutons natifs, `aria-pressed`).
- Responsive via `gsap.matchMedia()` (seuil 768 px).

## Sources des données

ADEME, agriculture.gouv.fr, SDES (statistiques.developpement-durable.gouv.fr), qqf.fr.
