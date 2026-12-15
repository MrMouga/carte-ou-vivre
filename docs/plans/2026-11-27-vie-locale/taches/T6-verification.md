# Tâche 6 — vérification par un vérificateur neuf
2026-12-15 (12:58 → 13:30) · rapport vérifié : [T6.md](T6.md) · commits du constructeur `1895519..b401be7` (plus `a60f7f8`, suivi de l'orchestrateur) · code vérifié : `a60f7f8`

**Verdict : confirmé.** Aucune affirmation du rapport n'est réfutée et toutes les vérifications passent. Ma suite entière, la première de la tâche, est verte : 527 tests unitaires, contrôle des jetons, **572 tests Playwright passés, 55 sautés, 0 rouge** (13,9 min). Les types et le build sont verts. J'ai rejoué moi-même les 7 étapes de details.md sur la version construite, avec mon propre script, en bureau et à 390 × 844 au toucher : **85 contrôles, 0 échec**. Le poids et les comptes refaits sur le fichier servi sont égaux au rapport et à la tâche 0c. Quatre écarts mineurs sont relevés plus bas, dans « Remarques » ; aucun ne touche le produit.

## Vérifications

### 1. Rapport et git
- Sections présentes : celles de T5, plus « Ce qui reste » et « Ce qui bloque ».
- Commits nommés présents (`git log --oneline e6e807d..HEAD`) : `1895519`, `8b91c99`, `c7188be`, `b401be7`, puis `a60f7f8` (orchestrateur, `progress.md` seul).
- `git status --short` : seul `docs/journal.md` est modifié, en plus de mes propres fichiers `T6-verif-*`.
- `progress.md` n'est touché que par `00fda9b` et `a60f7f8`, tous deux de l'orchestrateur (`git diff --stat 00fda9b..b401be7 -- progress.md` est vide).

### 2. Suites relancées
Avant la suite : port 4173 libre ; charge sur 5 minutes à 4,70 (`{ 5.20 4.70 4.32 }`). Pendant la suite, aucune écriture dans le dépôt : la sortie allait au scratchpad et n'a été copiée qu'après la fin. La charge, relevée toutes les 30 s, est restée entre 4,70 et 8,43.

| Commande | Lignes de résumé (les miennes) | Rapport | Sortie |
|---|---|---|---|
| `npm test` (13:00:47 → 13:14:45) | « Test Files  29 passed (29) » · « Tests  527 passed (527) » · « check-tokens : 51 fichier(s), aucune valeur arbitraire » · « 55 skipped » · « 572 passed (13.9m) » · code 0 ; aucun ✘, aucun test instable (`telephone-feuille.spec.ts:341` est vert) | unitaires 527/527 et jetons 51 : égaux ; pas de ligne Playwright (machine en veille) ; ma suite égale la dernière suite vérifiée (T5 : 572 passés, 55 sautés) | `captures/T6-verif-npm-test.txt` (avec la charge) |
| `npm run typecheck` (13:23) | `tsc --noEmit -p .`, code 0 | code 0 | `captures/T6-verif-typecheck.txt` |
| `npm run build` (13:23) | « ✓ built in 1.89s », code 0, `dist/version.txt` = `a60f7f8…` | « ✓ built in 16m 17s » (machine en veille), code 0 | `captures/T6-verif-build.txt` |

### 3. Critères de la tâche
- **Aucun critère nouveau.** Les 20 critères AC-1 à AC-20 ont chacun au moins un test qui porte leur id (`grep -rn "AC-<n>"`). Ils sont tous verts dans ma suite entière.
- **Les « critères » de la tâche sont les 7 étapes** de details.md, l. 114-123. Le constructeur les joue avec `captures/T6-preuve.spec.ts`, hors de la suite.
- **Ce que vérifie son script** (lu, et comparé au « then » de chaque étape) :
  - Il couvre chaque étape en entier : l'adresse exacte ; les groupes dans l'ordre ; 24 cases, aucune cochée ; les six lignes d'Auch ; le sort d'Auch, de Mende, de Saint-Véran, de Chamonix-Mont-Blanc, de Bordeaux et du Havre ; les raisons exactes ; les 4 communes du Cantal ; le nouvel onglet ; les mentions.
  - Il lit aussi la couleur des communes au pixel, sur le fond de secours.
  - Une seule limite : il compare les lignes de la fiche après avoir normalisé les blancs. L'espace insécable avant « : » n'y est donc contrôlé que dans les raisons, pas dans la fiche. Mon propre script compare les textes bruts et le confirme (voir 9).
- **Son script, lancé seul** sur ma version construite (port 4207) : « 3 passed (2.5m) », 113 contrôles « ok », 0 échec (`captures/T6-verif-preuve-constructeur.txt`).
  - Le test C donne cette fois les 4 lectures de l'étape 4 que la veille avait coupées : Saint-Véran et Chamonix-Mont-Blanc blanches (224, 219, 210 ; écart 0), Bordeaux et Le Havre colorées (226, 208, 168 ; écart 1).

### 4. Fichiers de preuve
- **Tous présents**, avec une date et un commit postérieurs au début de la tâche (2026-12-14 19:00) :
  - les 24 captures `T6-*.jpg` et les journaux, commités entre 01:48 et 04:19 le 2026-12-15 ;
  - `T6-preuve.config.ts`, modifié le 2026-12-14 à 19:16.
- **Toutes les captures font moins de 600 Ko** : la plus lourde, `T6-etape-7-1440x900.jpg`, fait 238 459 octets.
- **Une capture par étape et par largeur** : étapes 1 à 7 en bureau, 1 à 7 au téléphone.
- **Captures ouvertes** :
  - `T6-etape-2-1440x900.jpg` : la fiche de Saint-Véran, avec la seule raison « Commerces 30 : sous ton niveau « Diversifiée » (75) » ; la commune est blanche sur la carte, sa voisine Molines-en-Queyras colorée ; « Diversifiée » est cochée.
  - `T6-etape-2-390x844.jpg` : la même fiche dans la feuille du téléphone, la même raison, la commune blanche.
  - `T6-etape-7-390x844.jpg` : l'onglet « Critères », avec en bas le bloc des mentions, dont les trois textes de H225. Le compte collé dit « 568 communes passent tes critères », parce que l'étape 6 a ajouté un cran sous « Sans limite ».
  - `T6-etape-6-390x844.jpg` : le nouvel onglet, à l'onglet « Critères » ; « Diversifiée » (Commerces) et « 10 » (Restaurants) sont cochées ; le compte dit « Aucun plafond fixé ».
- **Journaux du constructeur** (`T6-preuve-passage-1.txt`, `T6-preuve-passage-2.txt`) : ils montrent ce que dit le rapport. Le bureau est vert de bout en bout de 00:25 à 00:26 ; le téléphone de 02:39 à 02:40 ; le test C a été coupé à l'étape 4 (02:58). Les comptes sont égaux (`T6-comptes.txt`, `mesure-tache-0.md`, section « Tâche 6 »).

### 5. Fichiers changés hors de la liste
`git diff --stat e6e807d..HEAD` : 34 fichiers, tous dans `captures/T6-*`, `mesure-tache-0.md`, `progress.md` et `taches/T6.md`. Aucun fichier de `src/`, `tests/`, `scripts/` ou `public/`. Le rapport le dit (« Aucun »).

### 6. Tests existants modifiés
- `git diff --stat --diff-filter=MDR e6e807d..HEAD -- tests src scripts` est vide. Le rapport le dit (« Aucun »).
- Aucun `.skip`, `.only` ou `.fixme` ajouté : le diff de `tests/` et de `src/` est vide.

### 7. Intouchables
- `git diff --quiet e6e807d..HEAD -- public/data/services.json scripts/data/services.py scripts/data/services-extrait.sql docs/specs` : code 0.
- `acceptance.json` : code 0, inchangé.
- L'arbre de travail est égal à `HEAD` pour `public`, `scripts`, `src`, `tests` et `docs/specs`.

### 8. Conditions d'arrêt
La seule condition d'arrêt est « une étape qui ne passe pas après 3 corrections ». Elle n'est pas atteinte : aucun correctif n'a été fait, et les 7 étapes passent, chez le constructeur comme chez moi.

### 9. Contre-épreuve
1. **Attendus écrits à la main avant d'ouvrir le journal du constructeur** (notes du scratchpad, reprises en tête de `captures/T6-verif-page.txt`). Ils viennent de details.md (l. 114-123), R64, R68, R69, R70, H220, H221, H224 et H225. Les textes sont écrits avec leurs espaces insécables ; ⍽ = U+00A0 :
   - « Commerces⍽: offre diversifiée (100) » … « Âge moyen⍽: 45,3⍽ans (France⍽: 42,0) » ;
   - « Commerces 30⍽: sous ton niveau «⍽Diversifiée⍽» (75) » ;
   - « Restaurants 9⍽: sous ton minimum de 10 » ;
   - « Âge moyen 45,3⍽ans⍽: au-dessus de ton plafond de 42⍽ans » ;
   - les trois mentions de H225 ;
   - adresses attendues : `/?loyer=1200`, puis `…vie=commerces:75`, `…,restaurants:10`, `…,age:42`.
2. **Recoupement par code INSEE** dans `dist/data/vie-locale.json`, après mon build. Le fichier est identique à `public/data/` (`cmp`), sha256 `b9c78f32…848924` (`captures/T6-verif-donnees.txt`) :

   | Commune (code) | Commerces | Restaurants | Services | Culture | Soins | Âge (dixièmes) |
   |---|---:|---:|---:|---:|---:|---:|
   | Auch (32013) | 100 | 42 | 100 | 95 | 75 | 453 |
   | Mende (48095) | 100 | 22 | 100 | 95 | 77 | 422 |
   | Saint-Véran (05157) | 30 | 9 | 20 | 45 | 18 | 511 |
   | Chamonix-Mont-Blanc (74056) | 85 | 104 | 100 | 80 | 85 | 450 |
   | Bordeaux (33063) | 100 | 953 | 100 | 99 | 96 | 378 |
   | Le Havre (76351) | 100 | 255 | 100 | 100 | 78 | 408 |

   - Soins des 4 communes du Cantal : 15031 = 59, 15035 = 55, 15047 = 51, 15171 = 54 (aucun nul).
   - **« Sans limite » n'écarte aucune de ces communes pour une autre raison.** Dans la page, Auch, Mende, Chamonix-Mont-Blanc, Bordeaux et Le Havre n'ont aucune raison, et Saint-Véran a exactement une raison à l'étape 2 et deux à l'étape 3.
3. **Les 7 étapes rejouées** sur la version construite (`a60f7f8`, `npx vite preview --port 4207`), avec mon script (`verif-page.mjs`, dans le scratchpad, recopié à la fin de `captures/T6-verif-page.txt`).
   - **Bilan** : 85 contrôles « ok », 0 échec, aux deux largeurs, sur le vrai fond Plan IGN, carte prête à la première ouverture.
   - **Étape 1** : adresse `/?loyer=1200`.
     - Groupes, dans l'ordre : Commerces | Restaurants | Services de proximité | Culture | Soins | Âge moyen | Mairie élue en 2026.
     - 24 boutons, aucun coché.
     - Les six lignes d'Auch sont **égales octet pour octet** aux attendus, espaces insécables comprises (culture 95 « offre culturelle diversifiée », soins 75 « bonne offre de soins »).
   - **Étape 2** : curseur sur « Sans limite », adresse `/?loyer=aucun&vie=commerces:75`.
     - Geste : la touche Fin en bureau ; le pouce glissé au doigt jusqu'au bout de la piste au téléphone.
     - Auch et Mende passent, sans aucune raison.
     - Saint-Véran a une seule raison, exactement R2. Sur ma capture, Auch est colorée.
   - **Étape 3** : adresse `/?loyer=aucun&vie=commerces:75,restaurants:10`. Chamonix-Mont-Blanc passe. Saint-Véran a exactement R2, puis R3.
   - **Étape 4** : adresse `/?loyer=aucun&vie=commerces:75,restaurants:10,age:42`. Bordeaux et Le Havre passent. Auch a une seule raison, exactement R4 ; elle est blanche sur ma capture.
   - **Étape 5** : les quatre communes du Cantal ont « Soins⍽: offre de soins limitée (59 / 55 / 51 / 54) », les valeurs du fichier.
   - **Étape 6** : même adresse dans le nouvel onglet.
     - Mêmes cases cochées et même curseur. Les deux onglets donnent : Louer ; Appartement ; Total ; Commerces › Diversifiée ; Restaurants › 10 ; Âge moyen › 42 ans ; Type de gare › Toutes ; loyer maximum = Sans limite.
     - Même sort et même bloc pour 10 communes : les 6, plus les 4 du Cantal.
     - **Même carte au pixel** : 0 pixel différent sur 639 000 en bureau, et sur 468 000 au téléphone, la fiche de Bordeaux ouverte dans les deux onglets.
     - Témoin de la comparaison : avec le second onglet encore sur la commune précédente, 96,6 % puis 86,4 % de pixels diffèrent. La comparaison détecte donc bien une carte différente.
     - Un cran sous « Sans limite » : `/?loyer=2000&…`, « 568 communes passent tes critères » dans les deux onglets.
   - **Étape 7** :
     - En bureau, un seul bloc de mentions dans le panneau de réglages. C'est l'avant-dernier élément, juste avant le compte collé (`p role=status`). Les trois textes de H225 y sont.
     - Au téléphone, dans les onglets « Critères » et « Les 10 premières », un bloc de mentions, dernier élément visible de l'onglet, avec les trois textes.
   - **Erreurs** : aucune erreur de page ou de console hors du fond. Les seuls messages sont des 404 de `data.geopf.fr` sur les tuiles ELEVATION : 47 en bureau, 28 au téléphone.
4. **Captures du constructeur** : voir 4.
5. **Poids** : `brotli -q 3 -c dist/data/vie-locale.json | wc -c` = **206 715** (brut 872 529). C'est égal au rapport et à la tâche 0c (206 715), sous la limite de 250 000.
6. **Comptes refaits par mon script** sur le fichier servi, joints par code :

   | Compte | Mon script | Rapport et tâche 0c |
   |---|---|---|
   | culture ≥ 30 / 60 / 75 | 34 537 / 28 787 / 16 530 | égaux |
   | soins ≥ 30 / 60 / 75 | 33 472 / 12 717 / 4 140 | égaux |
   | habitées sans culture | 4 (09304, 26375, 29083, 29084) | égal |
   | habitées sans soins | 7 (les mêmes, plus 17004, 29082, 56085) | égal |

7. **Code** : `git diff --stat e6e807d..HEAD -- src tests` est vide. Aucun correctif, aucun test changé, aucun `.skip`, `.only` ou `.fixme`.
8. **Ma suite, mes types et mon build** : voir 2. C'est la première suite entière de la tâche, et elle est verte.

## Remarques (aucune ne réfute le rapport)
- **Heures de certaines captures.** Le rapport date les captures du téléphone de 02:39-02:40, et la capture `T6-couleurs-secours-etape-2-auch.jpg` de 02:40-02:41. Or ces fichiers, ainsi que `T6-etape-1-390x844.jpg`, `T6-etape-1-390x844-criteres.jpg` et `T6-etape-2-390x844.jpg`, ont été commités dans `8b91c99` à 02:39:29, avant le début du passage 2 (02:39:48), et n'ont pas changé depuis.
  - Soit les reprises du passage 2 étaient identiques octet pour octet (c'est plausible : j'ai mesuré 0 pixel de différence entre deux onglets dans le même état).
  - Soit les fichiers commités viennent du passage 1 (00:26 et 00:42), qui était vert jusqu'à l'étape 2 au téléphone.
  - Dans les deux cas, ils sont postérieurs au début de la tâche et montrent bien ce que dit le rapport.
- **Deux captures identiques.** `T6-etape-6-390x844.jpg` est identique octet pour octet à `T6-etape-4-390x844-criteres.jpg` (`cmp`). L'état est le même et le rendu aussi (même constat dans ma mesure). Le script capture bien le second onglet (`capturer(pg2, …)`, l. 430). L'image ne prouve donc pas à elle seule qu'il s'agit du second onglet ; le journal et mon rejeu le prouvent.
- **Mon premier rejeu au téléphone.** Il est revenu à la touche Fin : mon script visait mal la piste du curseur. Après correction, le doigt amène bien le curseur sur « Sans limite », dans un essai à part puis dans le rejeu final. Le défaut était dans mon script, pas dans la page.
- **Un libellé de mon script.** `recoupe.py` nomme 15141 « Neussargues en Pinatelle » : c'est un libellé écrit par moi. `communes.json` dit « Neussargues-Moissac ». La jointure se fait par code, ce qui est sans effet sur les valeurs.

## Sorties
`captures/T6-verif-npm-test.txt`, `T6-verif-typecheck.txt`, `T6-verif-build.txt`, `T6-verif-donnees.txt`, `T6-verif-page.txt`, `T6-verif-preuve-constructeur.txt`. Mes captures d'écran restent dans le scratchpad de la session, hors du dépôt. Rien n'est commité.
