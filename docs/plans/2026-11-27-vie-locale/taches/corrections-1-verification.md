# Corrections 1 — vérification (relecteur neuf, reprise)
Date : 2026-12-15 · Début 18:26 · Fin 19:02 · Statut : **confirmé** (les deux corrections sont faites, et rien d'autre ; détails et réserves ci-dessous)

Mission : réfuter le rapport `taches/corrections-1.md`. Rien n'est corrigé ici. Le brouillon du premier vérificateur (coupé à 18:20) est remplacé : tout est refait.

## Verdict
- **Correction 1 (phrase des limites, H221 amendée)** : faite, conforme mot pour mot, U+00A0 compris, dans le code, les trois textes attendus des tests et la page construite (Bompas et Auch, bureau et téléphone). Rien d'autre ne bouge dans le bloc « Vie locale » (comparaison avec la version d'avant construite à part).
- **Correction 2 (attente dans le test de Montcher)** : une seule ligne ajoutée, aucune valeur attendue changée ; test vert dans ma suite et 10 fois sur 10 seul.
- **Ma suite entière** (18:32:45 → 18:53:30, 20,7 min) : Vitest 527/527, jetons sans valeur arbitraire, Playwright `569 passed`, `2 failed`, `55 skipped`, `1 did not run`. Les 2 rouges sont hors de la tranche, sur des tests que le diff ne touche pas, survenus pendant un pic de charge relevé (une sauvegarde Backblaze et Snapmaker Orca qui démarrent : charge sur 1 minute de 29,3 à 18:47:46 et 26,1 à 18:50:46) ; chacun est vert 3 fois sur 3, seul, au calme ; `chrome.spec.ts` (non joué) est vert seul. Aucun rouge dans `vie-locale.spec.ts` (52 verts).
- Le rapport du constructeur est exact sur tous les points vérifiés : diff, lignes citées, chiffres de sa suite (46 rouges, 525 verts), essais du test de Montcher (39 verts, 36 rouges tous à la l. 832), contre-épreuve, captures.

## 1. Rapport, commits, état du dépôt
- `git log --oneline dc3c966..HEAD` : `90f9cf5`, `7beb36b`, `d0fb3f9`, `705266f` (les quatre annoncés, rien d'autre).
- `git status --short` (18:26) : ` M docs/journal.md` et `?? taches/corrections-1-verification.md` (ce fichier) : propre hors journal. À la fin (19:02) : en plus, mes seuls fichiers `captures/corrections-1-verif-*.txt`.
- `git show --stat 7beb36b 90f9cf5` : 7beb36b = 10 fichiers `captures/corrections-1-*` + `taches/corrections-1.md` (4 591 lignes ajoutées, dont 2 images) ; 90f9cf5 = deux notes de `docs/solutions/` (+1 ligne chacune) et `docs/solutions/README.md` (+2/-2). **Que des documents** : aucun fichier de `src`, `tests`, `scripts`, `public`.
- Le rapport a ses sections : ce que l'utilisateur peut faire, corrections, critères, preuves, suite de tests, décisions, fichiers hors liste, tests existants modifiés, leçons.
- Les fichiers `captures/corrections-1-contre-epreuve.spec.ts` et `.config.ts` ne sont pas joués par la suite (`testDir: 'tests/e2e'` dans `playwright.config.ts`).

## 2. Diff du code depuis dc3c966
`git diff --stat dc3c966..HEAD` : hors `docs/`, seulement `src/domain/vieLocale.ts` (+1/-1), `src/domain/vieLocale.test.ts` (+1/-1), `tests/e2e/vie-locale.spec.ts` (+3/-2). Rien dans `docs/specs` (ni `acceptance.json` ni `details.md`), `plan.md`, `public/data`, `scripts/data`, `src/ui`.

`git diff dc3c966..HEAD -- src tests scripts public`, lu ligne à ligne :
- `src/domain/vieLocale.ts` l. 204 (`LIMITES_VIE`) : « Commerces, restaurants et services${NBSP}: » → « Commerces, restaurants traditionnels (hors restauration rapide) et services${NBSP}: ». Les trois autres lignes de la constante sont intactes.
- `src/domain/vieLocale.test.ts` l. 389 : même changement dans le texte attendu du test H221 ; rien d'autre.
- `tests/e2e/vie-locale.spec.ts` l. 644 (constante `LIMITES_VIE`) : même changement ; rien d'autre.
- `tests/e2e/vie-locale.spec.ts` l. 835 (test « R69 : fiche de Montcher… », toujours l. 831) : **une ligne ajoutée**, `await expect(fiche(page).locator('dl > div', { hasText: /^Restaurants/ })).toBeVisible(); // le fichier de la vie locale est arrivé`, entre « Ne passe pas tes critères » et `textesBruts`. Aucune ligne retirée ni changée dans ce test.
- `tests/e2e/vie-locale.spec.ts` l. 897 (ex-896, test « fiche longue en bureau… », l. 892) : `/^Commerces, restaurants et services/` → `/^Commerces, restaurants traditionnels \(hors restauration rapide\) et services/` (parenthèses échappées : correct).
- Aucune autre valeur attendue, aucun `.skip`, `.only`, `.fixme`, aucune assertion retirée (les 4 lignes retirées du diff sont les 4 remplacées citées).
- Ancienne phrase ailleurs (`grep -rn "restaurants et services" src tests scripts docs/specs docs/design index.html`) : seulement la docstring de `scripts/data/vie_locale.py` l. 304 (description du calcul R65, pas la phrase affichée), comme le dit le rapport. `acceptance.json` (AC-15) renvoie à « la phrase des limites de H221 » sans la recopier.

## 3. Phrase du code contre H221
Script `scratchpad/phrase/compare.mjs` : importe `LIMITES_VIE` d'une copie de `src/domain/vieLocale.ts` (Node 22.22, sans dépendance) et extrait le texte entre guillemets de la ligne H221 de `details.md`.
```
longueurs spec / code : 438 438
identiques (insécables du code remises en espaces) : true
U+00A0 dans le code : 5 aux positions 75,189,280,297,418
suivi de : "services : r" | "et soins : t" | "s. Soins : m" | "ns de 65 ans" | "ge moyen : r"
« : » précédés d'une espace ordinaire dans le code : 0
« : » dans le code : 4 ; « : » dans la spec : 4
apostrophes du code : U+27 ; de la spec : U+27
```
**Identique** caractère pour caractère, aux espaces insécables près : U+00A0 devant chacun des quatre « : » et dans « 65 ans » (comme avant la correction).

## 4. Unitaires, types, build, suite entière, test l. 831 cinq fois
Sorties complètes : `captures/corrections-1-verif-unit.txt`, `-typecheck.txt`, `-build.txt`, `-suite.txt` (avec le relevé de charge et `ps`), `-relances.txt`, `-831.txt` (toutes copiées du scratchpad quand aucun Playwright ne tournait).
- `npm run test:unit` (18:27) : `Test Files  29 passed (29)` · `Tests  527 passed (527)`, code 0 (= rapport). Le test H221 seul, en verbeux : `✓ … H221 : la phrase des limites, mot pour mot, avec l’espace insécable avant chaque « : »`.
- `npm run typecheck` (18:27) : `tsc --noEmit -p .`, aucune erreur, code 0 (= rapport).
- `npm run build` (18:28) : `✓ built in 3.91s` (avertissement habituel des morceaux de plus de 500 kB), code 0 ; `dist/version.txt` = `90f9cf583defe4d61bf6f8f443354dd81d23a26c` = HEAD. La nouvelle phrase est dans `dist/assets/index-CVwibLYS.js` ; l'ancienne n'est plus dans aucun JS construit.
- **Machine avant la suite** : 18:26 { 42,2 28,7 17,7 } ; 18:30 { 5,4 15,6 14,5 }. Teams et FaceTime ouverts mais à 0 % de processeur (pas d'appel visible), Backblaze `bzserv` à 0,3 % ; un onglet de VS Code à 130 % à 18:27. Lancement automatique (`scratchpad/v2c1/suite.sh`) quand la charge sur 5 minutes est passée sous 12 et le port 4173 libre : **18:32:45, { 3,45 11,07 12,88 }**.
- **Suite entière `npm test`** sur 90f9cf5 (18:32:45 → 18:53:30) :
  - Vitest : `Test Files  29 passed (29)` · `Tests  527 passed (527)`
  - Jetons : `check-tokens : 51 fichier(s), aucune valeur arbitraire`
  - Playwright : `2 failed` · `55 skipped` · `1 did not run` · `569 passed (20.7m)` · code de sortie 1
  - `vie-locale.spec.ts` : **52 verts, 0 rouge**, 2 ignorés ; dont AC-15 (l. 745), AC-18 (l. 768) et Montcher (l. 831) en bureau et au téléphone, la fiche longue (l. 892) en bureau (ignorée au téléphone, comme dans la suite du constructeur).
  - Charge pendant la suite (toutes les 30 s) : 3,5 à 13,5 sur 1 minute jusqu'à 18:46:46, puis 12,8 à 18:47:16, **29,3 à 18:47:46**, 23,8 à 18:48:16, 12,8 à 19,6 de 18:48:46 à 18:50:16, **26,1 à 18:50:46**, 18 à 22 jusqu'à la fin (sur 5 minutes : 7,9 à 11,2 jusqu'à 18:47:16, puis jusqu'à 17,3). `ps` à 18:52:40 : `bztransmit` (envoi de la sauvegarde Backblaze) 40 %, Snapmaker Orca 42 %, Arc 45 %, en plus des navigateurs de test.
- **Les 2 rouges**, tous deux au téléphone, tous deux hors de la tranche et de son diff, tous deux entre 18:46:16 (427 verts, 0 rouge) et 18:52:17 (544 verts, 2 rouges), c'est-à-dire pendant le pic :
  1. `proches-fiables.spec.ts:503` [mobile] (AC-8 (a), Rochelleville) : `toHaveAttribute('data-carte-prete', '1')` à `lib/carte.ts:185`, reçu `""` en 5 s = « carte pas prête en 5 s ». Relancé seul 3 fois (18:56:13-18:57:17, charge sur 5 min 11,6 à 11,7) : `1 passed (19.7s)`, `1 passed (18.7s)`, `1 passed (19.8s)`.
  2. `telephone-feuille.spec.ts:341` [mobile] : l'instable connu, même signature que la preuve `captures/T3-verif-telephone-feuille-341.txt` (`TypeError: Cannot read properties of null (reading 'x')`, l. 367). Relancé seul 3 fois (18:57:17-18:57:44) : `1 passed (8.2s)`, `1 passed (8.2s)`, `1 passed (7.0s)`.
- `1 did not run` = `chrome.spec.ts` (projet « limites », qui ne part que si tout le reste est vert). Joué seul (`--project=limites --no-deps`, 18:57:44) : `1 passed (13.8s)`.
- **Test de Montcher (l. 831, ligne inchangée) seul 5 fois** (projets bureau et mobile, un serveur neuf par passage, 18:58:00-18:59:06, charge sur 5 min 10,2 à 10,8) : **10 verts sur 10** (3,5 à 5,7 s chacun), code 0 à chaque passage.
- Comparaison au rapport : ses unitaires, types et build sont reproduits à l'identique. Sa suite avait 46 rouges sous charge (appel Teams, sauvegarde) ; la mienne, lancée au calme, n'en a que 2, attribuables au pic relevé et verts seuls. Comme lui, aucun rouge dans `vie-locale.spec.ts`, et le même `55 skipped` · `1 did not run`.

## 5. Contre-épreuve sur la version construite
Journal : `captures/corrections-1-verif-page.txt` (script : `scratchpad/v2c1/contre-epreuve.mjs`, écrit sans reprendre celui du constructeur ; lancé à 18:59, après la suite et les relances, jamais en même temps).
- Deux versions construites dans le scratchpad et servies chacune par `vite preview` : **avant** = `git archive dc3c966` (port 4261, `index-BJhzBxth.js`, qui contient l'ancienne phrase ; son `version.txt` dit HEAD parce que le build lit le hash du dépôt : elle se reconnaît à son JS) ; **après** = HEAD (port 4262, `index-CVwibLYS.js`, le même que `dist/`). Les fichiers de `public/` sont identiques entre les deux commits. Serveurs arrêtés à la fin (`kill -INT`) ; 4173, 4210, 5174, 5175 non touchés.
- Chromium du dépôt, WebGL logiciel ; bureau 1 440 × 900 à la souris, téléphone 390 × 844 au toucher (`hasTouch`, `isMobile`) ; fiche ouverte par la recherche du code postal, commune choisie par son nom et son département, tirés du fichier servi par code INSEE (Bompas 66021 → 66430, Auch 32013 → 32000). Carte prête au premier essai partout, fond « ign ».
- **Après** (bureau et téléphone, Bompas et Auch) : phrase lue dans la page = H221 amendée, caractère pour caractère ; 5 U+00A0 (4 avant « : », 1 dans « 65 ans ») ; aucune espace ordinaire devant « : » ; phrase visible ; bloc = titre, liste de six lignes, phrase, rien d'autre.
- **Avant** : phrase = l'ancienne (« Commerces, restaurants et services⍽: … »), ce qui montre que la contre-épreuve sait voir la différence.
- **Six lignes identiques avant et après**, dans les deux tailles d'écran, pour les deux communes, et égales aux attendus : Auch (écrits à la main d'après la vérification de T6, avant les corrections) « Commerces⍽: offre diversifiée (100) | Restaurants⍽: 42 | Services de proximité⍽: offre diversifiée (100) | Culture⍽: offre culturelle diversifiée (95) | Soins⍽: bonne offre de soins (75) | Âge moyen⍽: 45,3⍽ans (France⍽: 42,0) » ; Bompas (calculés du fichier servi par code INSEE : 75, 0, 80, 99, 85, 455) « Commerces⍽: offre diversifiée (75) | Restaurants⍽: aucun recensé | Services de proximité⍽: offre diversifiée (80) | Culture⍽: offre culturelle diversifiée (99) | Soins⍽: bonne offre de soins (85) | Âge moyen⍽: 45,5⍽ans (France⍽: 42,0) ». La phrase ne diffère que par « traditionnels (hors restauration rapide) ».
- Aucune erreur de page ni de console hors favicon et fond. **Total : 0 échec.**
- Mes captures (JPEG, 115 à 181 Ko, gardées hors du dépôt, ma consigne n'y autorisant que des `.txt`) : `scratchpad/v2c1/shots/verif-66021-bureau-1440x900.jpg`, `verif-66021-telephone-390x844.jpg`, `verif-32013-bureau-1440x900.jpg`, `verif-32013-telephone-390x844.jpg`. Celles d'Auch, ouvertes : en bureau, le bloc « Vie locale » en bas de la fiche, ses six lignes et la nouvelle phrase entière jusqu'à « recensement 2023. » ; au téléphone, la feuille montre le même bloc et la phrase entière.
- **Captures du constructeur, ouvertes** : `corrections-1-bompas-1440x900.jpg` montre la fiche de Bompas en bureau (recherche « Bompas (66) », loyer 1 200 €, « 34 674 communes passent tes critères »), la fin de « Services en voiture », puis « Vie locale » : Commerces offre diversifiée (75), Restaurants aucun recensé, Services de proximité offre diversifiée (80), Culture offre culturelle diversifiée (99), Soins bonne offre de soins (85), Âge moyen 45,5 ans (France : 42,0), et la nouvelle phrase entière, de « Commerces, restaurants traditionnels (hors restauration rapide) et services » à « recensement 2023. ». `corrections-1-bompas-390x844.jpg` montre au téléphone le contour de Bompas sur la carte et la feuille ouverte sur le même bloc, avec la même phrase entière. Elles disent ce que le rapport annonce.

## Remarques (sans effet sur le verdict)
- La docstring de `scripts/data/vie_locale.py` l. 304 dit encore « commerces, restaurants et services » : elle décrit le calcul R65, pas la phrase affichée ; laissée telle quelle, comme le rapport le dit.
- Les deux rouges de ma suite viennent de tests sensibles à la charge déjà connus (« carte pas prête en 5 s » et `telephone-feuille.spec.ts:341`) : même une suite lancée au calme peut en avoir si une sauvegarde démarre en cours de route.
