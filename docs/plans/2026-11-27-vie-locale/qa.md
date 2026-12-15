# QA navigateur — vie locale

Statut : terminé

Version : http://localhost:4210 (construite de 406f138, vraies données). Tailles : bureau 1 440 × 900, téléphone 390 × 844 (toucher), petit téléphone 375 × 548 (toucher). Outil : scripts Playwright (WebGL logiciel), hors dépôt. Captures : `captures/qa-*.jpg`. Date : 2026-12-15.

## Résumé
Aucun Bloquant, aucun Majeur. La catégorie « Vie locale » (six lignes, 18 pastilles), les fiches, l'adresse `vie=`, les états chargement et erreur et les mentions se comportent comme la spec, en bureau comme au téléphone. Les textes de fiche et de raisons sont identiques mot pour mot à R68 et R69, espaces insécables comprises. Cinq Mineurs : trois sont des détails d'interface (focus perdu après « Réessayer » quand `vie` est dans l'adresse, « Réessayer » discret, pas de message « Chargement » dans le panneau), un est une remarque sur Île-de-Sein, un est le fond IGN en panne déjà connu. Le fond de carte IGN était parfois indisponible pendant mes essais (« Fond de carte indisponible », R8) : sans effet sur le reste.

## Bloquant
Aucun.

## Majeur
Aucun.

## Mineur
1. **Focus perdu après « Réessayer » quand `vie` est dans l'adresse** (bureau, `/?loyer=1200&vie=commerces:75`, fichier coupé puis rétabli). Attendu : un focus utilisable après l'action (WCAG 2.4.3). Vu : après « Réessayer » la page se reconstruit et `document.activeElement` est `BODY` ; un utilisateur au clavier repart du haut de la page. Sans `vie` dans l'adresse (erreur du panneau seul), le focus va sur le bouton du titre « Vie locale » : correct. Capture : `captures/qa-bureau-erreur-avec-vie.jpg` (l'état d'erreur lui-même).
2. **« Réessayer » ressemble à du texte** (bureau et petit téléphone, erreur du panneau). Vu : texte gris `rgb(91,102,100)` de 13 px, sans fond ni soulignement, à côté du « Réessayer » sombre plein de l'erreur de page. Contraste suffisant, cible de 44 px de haut à 375 px, mais on ne voit pas que c'est un bouton. Capture : `captures/qa-petit-erreur-panneau.jpg`. (Motif repris de « Services » ; déjà décidé en tâche 2, je confirme que c'est discret.)
3. **Panneau sans message pendant le chargement** (R71 ne le demande que pour la fiche ; décision déjà notée en tâche 2). Vu : les 18 cases sont inactives (comptées : 18 désactivées) pendant 6 s retardées, sans phrase ; la fiche dit bien « Chargement de la vie locale… ». Capture : `captures/qa-bureau-chargement-panneau.jpg`, `qa-bureau-chargement-fiche.jpg`.
4. **Île-de-Sein (29083)** : commerces, restaurants et services ont une valeur, culture et soins disent « pas de chiffre » : conforme, mais avec « Commerces 30 », « Restaurants 3 » la fiche liste les raisons de refus avant ; à confirmer que l'utilisateur comprend « pas de chiffre » (la fiche n'explique pas pourquoi). Capture : `captures/qa-bureau-fiche-Sein.jpg`.
5. **Fond IGN** : 404 de `data.geopf.fr` (déjà connu) et `favicon.ico` en 404 ; aucune autre erreur de page ou de console sur tous les parcours (bureau, 390, 375).

## Ce qui est conforme
- **Catégorie, bureau** (`/?loyer=1200`, `captures/qa-bureau-initial.jpg`) : adresse devenue `/?loyer=1200` ; six groupes dans l'ordre Commerces, Restaurants, Services de proximité, Culture, Soins, Âge moyen, puis « Mairie élue en 2026 » ; 3 pastilles par ligne (Limitée / Satisfaisante / Diversifiée ; Soins : … / Bonne ; Restaurants 1 / 3 / 10 sous « Au moins » ; Âge moyen 38 / 42 / 50 ans sous « Sous ») ; rien de coché. Tailles des pastilles : 101 × 44 px en bureau, au moins 84 × 44 au téléphone (WCAG 2.5.8 largement respecté).
- **Gestes** : cocher « Diversifiée » → `vie=commerces:75` ; cliquer « Satisfaisante » bascule vers `commerces:60` et décoche l'autre ; reclic = décoche, `vie` disparaît ; trois lignes → `vie=commerces:75,restaurants:10,age:42`. Résumé replié : « 3 choix », puis « 4 choix » avec « Gauche » coché (H213). Compte : `/?loyer=2000&vie=…` → « 568 communes passent tes critères », identique dans un nouvel onglet avec les mêmes trois cases cochées (`captures/qa-bureau-adresse.jpg`).
- **Adresse invalide** : `vie=commerces:80,bars:3,age:42,age:50,restaurants:3` → réécrite `vie=restaurants:3,age:42` ; `vie=commerces:80` seul → `vie` retirée (R70).
- **Fiches** (bureau, 390, 375) : six lignes et phrase des limites exactes (H221), espace insécable avant « : » et « ans », « 12 553 » avec espace insécable (Paris), titre de niveau 3 « Vie locale » après « Services en voiture ». Auch : 100 / 42 / 100 / culture 95 / soins 75 / 45,3 ans (France : 42,0) ; Saint-Véran avec trois réglages : exactement « Commerces 30 : sous ton niveau « Diversifiée » (75) », « Restaurants 9 : sous ton minimum de 10 », « Âge moyen 51,1 ans : au-dessus de ton plafond de 42 ans », dans cet ordre (H222) ; Bompas (66021) : « Restaurants : aucun recensé » et raison « Restaurants 0 : sous ton minimum de 1 ». Bordeaux, Le Havre, Paris passent ; Mende (42,2) est écartée par l'âge. Captures : `qa-bureau-fiche-StVeran.jpg`, `qa-bureau-fiche-Auch.jpg`, `qa-bureau-fiche-Sein.jpg`, `qa-bureau-fiche-Paris.jpg`, `qa-bureau-fiche-bompas.jpg`, `qa-tel-fiche-*.jpg`, `qa-petit-fiche-*.jpg`.
- **Aucune commune** : `/?loyer=500&vie=…` (cinq lignes) → « Aucune commune ne passe tes critères » (`qa-bureau-aucune-commune.jpg`). En sans plafond, pas de compte : comportement des tranches précédentes.
- **États** : chargement retardé → 18 cases inactives, fiche « Chargement de la vie locale… », puis les six lignes. Échec sans `vie` : « Vie locale indisponible. » + « Réessayer » dans le panneau et dans la fiche, le reste de la page marche ; après « Réessayer », les six lignes reviennent, focus sur le titre « Vie locale ». Échec avec `vie` : toute la page en erreur (« La carte n'a pas pu se charger. », un seul « Réessayer ») (R71, `qa-bureau-erreur-avec-vie.jpg`).
- **Mentions** : les trois textes de H225 présents, en bas des onglets « Critères » et « Liste » à 390 et 375 (`qa-tel-mentions-*.jpg`, `qa-petit-mentions-*.jpg`). En bureau, mentions en bas du panneau : vues dans le texte de la page ; la position exacte avant le compte collé n'a pas été re-mesurée par moi (voir Non vérifié).
- **Hauteur au téléphone** : six lignes = 316 px à 390 et à 375 (sous la limite de 350 px de H226) ; Âge moyen avec « Sous » sous le nom.
- **Clavier (bureau)** : Tab traverse les 18 pastilles dans l'ordre visuel (Commerces 3, Restaurants 3, Services 3, Culture 3, Soins 3, Âge 3) puis la mairie ; `:focus-visible` vrai, contour 2 px plein `rgb(31,42,42)` décalé de 2 px ; Espace coche (`aria-pressed=true`, `vie=culture:60`), Entrée décoche. Capture : `qa-bureau-focus.jpg`.
- **Lecteur d'écran** : chaque ligne est `role=group` nommé par son titre (`aria-labelledby`), et « Au moins » / « Sous » sont liés par `aria-describedby` ; boutons à bascule `aria-pressed`.
- **Petit téléphone 375 × 548** : cases cochables au toucher (`tap`), rien de coupé dans la fiche ni le panneau (la feuille défile), « Réessayer » 63 × 44 px.

## Non vérifié
- Mention en bureau « juste avant le compte collé » : texte présent, ordre au pixel non mesuré (le rejeu de la tâche 6 le fait).
- Lecteur d'écran réel (VoiceOver) : seul l'arbre d'accessibilité Playwright a été lu.
- Fond de carte IGN : parfois « indisponible » (404 data.geopf.fr) ; aspect de la carte coloriée sur fond IGN complet non jugé.
- Vitesse de la carte (H163) : non mesurée ici (acceptée par Vincent le 2026-12-14).
- Curseur du prix visible à 375 × 548 au chargement (H48) : mesuré seulement après défilement ; couvert par le test hors critère de mairies.
- Fiche de la feuille téléphone en entier à chaque taille : lue par le texte et trois captures, pas toutes les 6 communes en image.
