# Vérification de la tâche 5 — La fiche et ses états
Vérificateur neuf · 2026-12-14, de 18:27 à 18:55 · HEAD `d4bc3b9` · Version complète (la première, provisoire, a été écrite avant la suite entière).

## Verdict : confirmé
Aucune affirmation du rapport n'est réfutée. Toutes les vérifications passent : suite entière verte, types et build verts, les quatre critères ont chacun un test qui vérifie leur « then » en entier aux deux largeurs, et la page construite fait ce que le rapport dit (fixture et vraies données). Quatre remarques, aucune bloquante (en bas).

## 1. Rapport, commits, état
- `taches/T5.md` a toutes ses sections (ce que l'utilisateur peut faire, critères, preuves, suite, décisions, fichiers hors de la liste, tests existants modifiés, limites de la preuve, leçons).
- `git log --oneline 48414bb..HEAD` : `d4bc3b9`, `728ad87`, `2833390`, les trois commits nommés (48414bb à 17:40:37, 2833390 à 17:55:54, d4bc3b9 à 18:27:23).
- `git status --short` au départ : ` M docs/journal.md` seulement. À la fin : en plus, mes seuls fichiers (`captures/T5-verif-*.txt`, ce rapport).

## 2. Suite entière, types, build (relancés par moi)
Avant : port 4173 libre ; charge sur 5 minutes 4,69 (`{ 2.36 4.69 6.10 }`). Aucun fichier du dépôt écrit pendant que Playwright tournait (sortie dans le scratchpad, copiée ensuite).

| Commande | Ma sortie | Le rapport | Fichier |
|---|---|---|---|
| `npm test` (18:30:14 → 18:45:02) | « Test Files  29 passed (29) » · « Tests  527 passed (527) » · « check-tokens : 51 fichier(s), aucune valeur arbitraire » · « 55 skipped » · « 572 passed (14.8m) » · « code de sortie 0 » ; aucun rouge, aucun test instable ; charge en fin 7,42 | 527 · 51 fichiers · 55 sautés · 572 passés (14.1m) · code 0 | `captures/T5-verif-npm-test.txt` |
| `npm run typecheck` | « code de sortie 0 » | code 0 | `captures/T5-verif-typecheck.txt` |
| `npm run build` | « ✓ built in 1.99s », « code de sortie 0 », `dist/version.txt` = `d4bc3b9d…` | « ✓ built in 1.92s », code 0 | `captures/T5-verif-build.txt` |

Comptes cohérents avec la tâche 4 (`T4-verif-npm-test.txt` : 559 passés, 54 sautés) : + 13 passés (7 tests × 2 largeurs, moins « fiche longue » au téléphone) et + 1 sauté. `telephone-feuille.spec.ts:341` [mobile] vert dans ma suite.

## 3. Les critères : tests lancés seuls, et lus face au « then »
`grep -rn "AC-<n>"` : AC-7 `vie-locale.spec.ts:695`, AC-10 `:721`, AC-15 `:745`, AC-18 `:768` (et le test à part des parenthèses, `:850`). Lancés seuls, aux deux largeurs, avec AC-6 et AC-15 de services : « 24 passed », « 2 skipped » (les deux « fiche longue » au téléphone), code 0 (`captures/T5-verif-taches-seules.txt`).

J'ai écrit les attendus à la main d'après acceptance.json et details.md **avant** d'ouvrir les tests, puis comparé :
- **AC-7** : en entier. `vie=soins:60`, « 4 communes passent tes critères », Rhinval, Portmer, Grandeville, Quaibleu dans l'ordre ; Rhinval sans « Ne passe pas » et sans raison de soins ; « Soins : pas de chiffre » dans sa fiche ; `vie=soins:75`, « 2 communes », Rhinval puis Grandeville ; les trois raisons (Quaibleu 74, Portmer 67, Terrebasse 36) mot pour mot. « Bonne » est cochée après une réouverture à l'adresse `vie=soins:60` (même état que « puis coche »). Valeurs entre parenthèses : lues comme des explications (D2), voir le test à part.
- **AC-10** : en entier. Le bloc de Terrebasse est comparé en entier (titre, six « pas de chiffre », phrase des limites) ; `vie=commerces:30`, « 4 communes », Terrebasse absente, raison « Commerces : pas de chiffre, commune sans habitant ».
- **AC-15** : en entier. Le bloc vient après « Services en voiture » et sa phrase ; tout ce qui suit le titre est comparé par `toEqual` à `['Vie locale', six lignes, phrase H221]` (rien avant, rien après) ; les espaces insécables sont vérifiées sur le texte brut (« Commerces␣: », « 43,4␣ans (France␣: 42,0) », aucune espace ordinaire devant « : » dans tout le bloc) ; Rhinval : ses quatre lignes. La phrase du test est identique à H221 de details.md octet pour octet (contrôle Python).
- **AC-18** : en entier. Carte prête et liste de 5 communes pendant que le fichier est retenu ; 18 pastilles inactives ; bloc = « Vie locale », « Chargement de la vie locale… », hors de toute zone d'annonce ; reçu : six lignes et phrase, 18 pastilles actives ; erreur : alerte et « Réessayer » dans la catégorie et dans la fiche ; « Réessayer » de la fiche : focus au `h3`, 3e demande, lignes revenues, plus aucune alerte ; `vie=commerces:75` : ni carte ni liste avant le fichier, puis « 3 communes » (Portmer, Grandeville, Quaibleu) et l'adresse gardée. Le test retient la réponse à la main au lieu d'un vrai délai de 3 s : je l'ai refait avec un vrai délai de 3 s (§ 9).
- **Valeurs entre parenthèses** (`:850`) : AC-6 culture 78 / 83 / 100 / 95, AC-7 soins « pas de chiffre » / 67 / 95 / 74, AC-8 âge 39,6 / 37,9, AC-9 Grandeville « Mairie : Gauche », commerces 100, restaurants 400, âge 37,9. Chaque valeur est lue dans la fiche ; **toutes égales à la fixture** (`items[].vie_locale`), libellés de H221 compris.

## 4. Fichiers de preuve
Tous présents, tous datés de 17:55 à 18:26 (après le début, 17:40:37), tous sous 600 Ko (le plus lourd : 167 360 octets). Ouverts :
- `captures/T5-preuve.txt` : textes du bloc de Portmer aux deux largeurs, états chargement et erreur, Auch (100 / 42 / 100 / 95 / 75 / 45,3, égal à ma jointure par code INSEE de `public/data/vie-locale.json` : 32013 → 100, 42, 100, 95, 75, 453, `age_france` 420), L'Île-d'Yeu, Jacob-Bellecombette sur deux lignes (51 px) ; « aucune » erreur de page.
- `T5-fiche-portmer-1440x900.jpg` : le bloc « VIE LOCALE » sous la phrase de « Services en voiture », six lignes libellé à gauche et valeur en gras à droite, filets, puis la phrase des limites.
- `T5-fiche-erreur-390x844.jpg` : dans la feuille, après « Gare grandes lignes » et sa phrase : « VIE LOCALE », « Vie locale indisponible. », « Réessayer ».
- `T5-fiche-ile-d-yeu-1440x700-bas.jpg` : fiche défilée jusqu'en bas, le bloc entier et la phrase des limites entière à l'écran.
- `T5-npm-test.txt`, `T5-typecheck.txt`, `T5-build-final.txt`, `T5-rouge.txt` (« 13 failed », « 1 skipped », chacun faute du titre « Vie locale ») : conformes au rapport.

## 5. Fichiers hors de la liste
`git diff --stat 48414bb..HEAD` : hors liste, `mesure-tache-0.md` (une section ajoutée) et `captures/T5-preuve.spec.ts`, `T5-preuve.config.ts` : nommés et expliqués dans le rapport. `VieLocale.tsx` et `Settings.tsx` non touchés, comme dit.

## 6. Tests existants modifiés
`git diff --stat --diff-filter=MDR 48414bb..HEAD -- tests src scripts` : `src/App.tsx` (+2), `src/ui/Fiche.tsx`, `tests/e2e/services.spec.ts` (7 +, 2 −), `tests/e2e/vie-locale.spec.ts` (268 +, 0 −).
- `services.spec.ts` : le diff ne touche que `sousChomage` et son commentaire (s'arrête au titre « Vie locale », et vérifie qu'il est là). C'est l'exception accordée par le plan ; la raison tient (R69 met le bloc en fin de fiche, détail du tableau d'impact de details.md). Tests d'AC-6, AC-15 et R57 de services : verts dans ma suite, aux deux largeurs.
- `vie-locale.spec.ts` : ajouts seulement, aucun test des tâches 2 à 4 changé.
- Aucun `.only`, `.fixme`, aucun test supprimé. Un seul `test.skip` ajouté : `test.skip(largeur < 1024, 'bureau')` dans le nouveau test « fiche longue en bureau », sur le modèle de `services.spec.ts:206` (voir remarques).

## 7. Intouchables
`git diff --quiet 48414bb..HEAD -- public/data/services.json scripts/data/services.py scripts/data/services-extrait.sql docs/specs` : code 0 (acceptance.json inchangé). `data-raw/services-carreaux.csv.gz` : daté du 26/11, sha256 `5a901bf31caf…` (celui de CLAUDE.md).

## 8. Conditions d'arrêt
Aucune atteinte : `services.spec.ts` changé seulement dans `sousChomage` ; aucun test d'annonce tombé (suite entière verte, dont `etats.spec.ts`, `fumee.spec.ts`, R57 de services).

## 9. Contre-épreuve propre à la tâche
Version construite (`d4bc3b9`) servie par `npx vite preview --port 4191` (ni 4173, ni 5174, ni 5175 ; arrêtée ensuite), pilotée par un script à moi hors du dépôt ; journal : `captures/T5-verif-page.txt`. Fixture recomposée par code INSEE depuis les acceptance.json ; vrai fichier pour les vraies données, fond IGN coupé (fond de secours R8 : seul le contenu de la fiche compte ici).
1. Attendus écrits avant les tests : voir § 3. Aucun morceau de « then » non vérifié.
2. Test à part des parenthèses : existe, lit chaque valeur, conforme à la fixture (§ 3).
3. Dans la page, aux deux largeurs : titres de niveau 3 de la fiche `["Services en voiture", "Vie locale"]` ; le bloc = `H3, DL, P`, dernier enfant de la fiche, aucune ligne de liste ; six lignes brutes dans l'ordre de R69 avec « ␣: » insécable ; phrase = H221 (une fois les insécables remises en espaces), « ␣: » insécable 4 fois, espace ordinaire devant « : » 0 fois ; chargement « Chargement de la vie locale… », hors de toute zone d'annonce ; erreur : « Vie locale indisponible. » et « Réessayer », 1 alerte dans la catégorie et 1 dans la fiche ; « Réessayer » de la fiche : focus sur le `H3` « Vie locale », **seule** demande `/data/` qui suit : `/data/vie-locale.json`, puis 0 alerte. `git diff 48414bb..HEAD -- src | grep '^+' | grep 'role="status"\|aria-live'` : vide.
4. AC-18 avec un **vrai délai de 3 s** : sur `/?loyer=1200`, carte prête et liste « 5 communes » (Terrebasse 65, Rhinval 52, Portmer 46, Grandeville 31, Quaibleu 9) avant la réponse, 18 pastilles inactives, 6 cases de la mairie actives, fiche de Portmer en chargement ; à la réponse, six lignes et 0 pastille inactive ; en erreur (500 après 3 s) : catégorie et fiche le disent. Sur `/?loyer=1200&vie=commerces:75` : à 1,5 s, ni carte ni liste ; à 3,4 s, « 3 communes » : Portmer, Grandeville, Quaibleu. Aux deux largeurs, aucune erreur de page.
5. Vraies données : Auch (32013) « Commerces : offre diversifiée (100) », « Restaurants : 42 », « Services de proximité : offre diversifiée (100) », « Culture : offre culturelle diversifiée (95) », « Soins : bonne offre de soins (75) », « Âge moyen : 45,3 ans (France : 42,0) » = fichier servi, joint par code INSEE. Île-de-Sein (29083) : « Culture : pas de chiffre », « Soins : pas de chiffre », le reste chiffré (30, 3, 35, 58,0 ans). Beaumont-en-Verdunois (55039, population 0) : six « pas de chiffre » et la phrase. Bompas (66021) : « Restaurants : aucun recensé ». L'Île-d'Yeu (85113) à 1 440 × 700 : la phrase des limites, à 1 208–1 332 px avant défilement, est entière à l'écran après (543–667 px, fiche de 16 à 684).
6. `services.spec.ts` : seul `sousChomage` (§ 6) ; AC-6, AC-15, R57 verts.
7. Textes interdits (« / 100 », « qui pass », « Commerce alimentaire ») ajoutés dans `src` : aucun ; contrôle des jetons vert.
8. Captures : 20 fichiers `T5-fiche-*`, tous sous 600 Ko ; trois ouvertes (§ 4).
9. Fichiers hors de la liste : § 5.
10. Ma suite, types, build : § 2, mêmes résultats que le rapport.

## Remarques (non bloquantes)
- **Phrase des limites seulement avec les six lignes** (décision du constructeur, visible) : R69 dit « toujours ». R54 de services dit la même chose (« Puis la phrase des limites (H159), toujours. ») et `FicheServices.tsx` ne la montre, lui aussi, que dans l'état prêt : la lecture suit ce précédent. Le test d'AC-18 la fige (bloc en chargement = titre + texte de chargement). À trancher par Vincent si « toujours » voulait dire « même en chargement ».
- **Lignes en liste de définitions** (`dl`) et non en liste à puces comme « Services en voiture » : raison prouvée (`T5-contre-epreuve-liste.txt` : en `li`, le test d'AC-9 de la tâche 4 tombe). Même rendu à l'écran.
- **`test.skip` au téléphone** dans le nouveau test « fiche longue en bureau » : test de bureau par nature (plan : « fiche longue en bureau »), même forme que `services.spec.ts:206` ; pas un test existant sauté.
- La charge relevée par le constructeur pendant sa suite (5,7 puis 6,8) n'est pas écrite dans `T5-npm-test.txt` : invérifiable, sans effet (ma suite est verte).
- Hors de cette tâche (crédibilité, tâche 0d / démo) : Bompas (7 832 habitants) et Montigny-en-Gohelle (9 743) ont 0 restaurant dans le fichier servi.
- `passes` d'AC-7, AC-10, AC-15, AC-18 vaut encore `false` dans acceptance.json : c'est à /build de l'écrire, pas au constructeur.
