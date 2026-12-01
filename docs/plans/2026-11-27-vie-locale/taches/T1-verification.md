# Vérification de la tâche 1 — Les règles du filtre, l'adresse et les textes
Vérificateur neuf · 2026-12-01, 21:00 à 21:30 · rapport vérifié : `taches/T1.md` · commits `cc45544..2a3536d`

## Verdict
**Confirmé.** Je n'ai réfuté aucune affirmation du rapport. La suite entière relancée par moi donne les mêmes lignes de résumé. Les listes de communes d'AC-2 à AC-10, recalculées à la main depuis la fixture avant d'ouvrir les tests, sont celles des tests et celles des critères, sans un écart. Un test jetable écrit hors du dépôt (19 vérifications) passe. En plus de ce qui était demandé, j'ai ouvert la version construite dans un navigateur : les trois réécritures d'adresse d'AC-16 s'y produisent bien, et l'effet annoncé par le constructeur (« lu dans le code, pas vérifié ») est réel. Six points à connaître dans « Remarques » ; aucun n'est un défaut à corriger dans cette tâche.

## Les 9 vérifications
| # | Vérification | Résultat | Preuve |
|---|---|---|---|
| 1 | Sections du rapport, commits, dépôt propre | passe | Le rapport a ses sections (ce que l'utilisateur peut faire, critères, preuves, suite de tests, décisions, fichiers hors liste, tests existants modifiés, conditions d'arrêt, suite, leçons). `git log --oneline cc45544..HEAD` : `9ee7a90` (code, tests, preuves, leçons) et `2a3536d` (« feat(vie-locale): tâche 1 — rapport de la tâche »), comme annoncé. `git status --short` avant mes écritures : ` M docs/journal.md` seulement. |
| 2 | Suites relancées par moi | passe | `npm test` entier (21:00:28 à 21:18:23, port 4173 libre, charge sur 5 min à 5,57 au lancement, code de sortie 0) : « Test Files  29 passed (29) », « Tests  527 passed (527) », « check-tokens : 50 fichier(s), aucune valeur arbitraire », « Running 573 tests using 2 workers », « 53 skipped », « 520 passed (17.8m) » — les lignes du rapport, à la durée près (18.7m chez lui). Aucun rouge, donc aucune relance. `npm run typecheck` : `tsc --noEmit -p .`, code 0. `npm run build` : « ✓ 83 modules transformed. », « ✓ built in 3.91s », `dist/version.txt` = `2a3536d…`. Sorties : `captures/T1-verif-npm-test.txt`, `T1-verif-typecheck.txt`, `T1-verif-build.txt`. Pendant la suite, je n'ai rien écrit dans le dépôt (sortie gardée dans le scratchpad, copiée après). |
| 3 | Un test par règle, à son nom, vert, qui vérifie la règle | passe | La tâche n'a pas de critère AC à elle. Les tests nommés « R68 … » (19), « R70 … » (8), « H222 … » (2), « H213 … » (2), « H221 … » (5), « R69 … » (4) existent et passent, lancés seuls avec le test de la tâche 0b : « Test Files  4 passed (4) », « Tests  119 passed (119) » (`captures/T1-verif-tests-domaine.txt`). Lecture des tests ci-dessous. |
| 4 | Fichiers de preuve | passe | Les 5 fichiers `captures/T1-*.txt` cités existent, datés de 20:15:54 à 20:56:23 ; `mesure-tache-0.md` de 20:17:58 (la tâche a repris après le commit `cc45544` de 20:13). Ouverts : `T1-tests-domaine.txt` (101 lignes « ✓ », « Tests  101 passed (101) », 20:16:32) ; `T1-contre-epreuve-rouge.txt` (« Tests  19 failed | 82 passed (101) », les 19 rouges sont bien des tests R68, R70, H213, H222, H221, R69) ; `T1-npm-test-1.txt` (« 1 failed », `cadre-de-vie.spec.ts:399`, « 1 did not run », « 518 passed (17.1m) ») ; `T1-npm-test-2.txt` (« 53 skipped », « 520 passed (18.7m) ») ; `T1-relance-cadre-399.txt` (« 3 passed (10.0s) »). Tous disent ce que le rapport dit. |
| 5 | Fichiers hors de la liste de la tâche | passe | `git diff --stat cc45544..HEAD` : 17 fichiers. Hors liste : les 5 captures, `mesure-tache-0.md`, `taches/T1.md`, les 2 leçons de `docs/solutions/` et leur index. Tous nommés et expliqués dans le rapport. Rien dans `src/ui/`, `src/App.tsx`, `tests/`, `scripts/`, `public/`, la spec, `plan.md` ni `progress.md`. |
| 6 | Tests existants modifiés | passe | `git diff --numstat` : `mairies.test.ts` +18 / 0, `url.test.ts` +67 / 0, `vieLocale.test.ts` +385 / 0. `git diff … \| grep '^-'` ne rend que les trois lignes d'en-tête : aucune ligne existante changée ni retirée. Aucun `.skip`, `.only`, `.fixme` ajouté. Le rapport le dit tel quel. |
| 7 | Intouchables | passe | `git diff --quiet cc45544..HEAD -- public/data/services.json scripts/data/services.py scripts/data/services-extrait.sql docs/specs` → code 0. `acceptance.json` non modifié (AC-2 à AC-10 et AC-16 toujours à `passes: false` : ils portent sur la page). |
| 8 | Conditions d'arrêt | aucune atteinte | Aucun test protégé ne tombe (suite entière verte). Le seul appel d'`evaluer` hors des tests, `src/App.tsx` l. 277, est inchangé (6 paramètres) ; seule la ligne de signature change dans `score.ts` (7e paramètre facultatif). |
| 9 | Contre-épreuve | passe | Ci-dessous ; sorties : `captures/T1-verif-contre-epreuve.txt` (avec le test jetable recopié à la fin) et `captures/T1-verif-navigateur.txt`. |

## Lecture des tests (vérification 3)
- **R68** : les neuf tests « R68 — calcul d'AC-2 » à « … d'AC-10 » comparent la liste entière (noms et scores, dans l'ordre) et les raisons en texte, calculées par `evaluer` sur les six communes de la fixture (loyers et populations joints par code INSEE à la fixture de cadre-de-vie, mairies à celle de mairies). Ils vérifient tout ce que chaque critère dit du **calcul** : listes, scores inchangés, raisons mot pour mot, cas d'égalité (60 passe « Satisfaisante », 3 restaurants passent « 3 », 42,0 ne passe pas « 42 ans »), sans chiffre qui passe (Rhinval, soins), population 0 qui ne passe jamais. Ce qu'ils ne vérifient pas, et que le rapport dit : la page (pastilles cochées, fiche à l'écran, catégorie repliée), aux tâches 3 à 5. S'y ajoutent la page sans plafond (Terrebasse et Rhinval écartées, aucun score), 0 restaurant, le fichier non chargé, et les espaces insécables comparées caractère par caractère.
- **R70** : les trois adresses d'AC-16 mot pour mot, plus l'ordre fixe, les niveaux valides et invalides de chaque ligne, la première entrée valide, l'ordre des douze paramètres, l'absence du champ `vie`. Une limite : remarque 1.
- **H222** : Terrebasse, réglage écrit à l'envers, cinq raisons dans l'ordre mairie, commerces, restaurants, âge, métier, en texte ; un second test pose les six lignes entre le prix et un proche.
- **H213** : « 3 choix » (une ligne + Gauche + Sans étiquette), « 1 choix », « 4 choix » (AC-9), « 6 choix », « Peu importe » (champ absent, vide, niveau hors de R70).
- **H221** : les neuf bords 0, 1, 29, 30, 59, 60, 74, 75, 100 pour chacune des quatre notes, et la phrase des limites mot pour mot.
- **R69** : six lignes de Portmer et de Rhinval (AC-15), « aucun recensé », « 9 800 » et « 42,0 ans (France : 42,0) » avec leurs espaces insécables, l'âge des Français lu dans le fichier, six « pas de chiffre » (AC-10).

## Contre-épreuve (vérification 9)

### (1) Les listes d'AC-2 à AC-10, recalculées à la main
Depuis `items[].vie_locale` et `variante_cas_surs` de `acceptance.json`, avant de lire les attendus des tests. Départ (/?loyer=1200) : Terrebasse 65, Rhinval 52, Portmer 46, Grandeville 31, Quaibleu 9 ; Montcher (loyer 1 560 €) ne passe jamais.

| Critère | Réglage | Passent, d'après mon calcul | Attendu du test | « then » du critère |
|---|---|---|---|---|
| AC-2 | commerces 75 | Portmer (90), Grandeville (100), Quaibleu (100) ; Terrebasse 60 et Rhinval 65 écartées | identique | identique (3 communes) |
| AC-3 | commerces 60, puis 30 | les 5 (Terrebasse 60 = le niveau) ; les 5 | identique | identique |
| AC-4 | restaurants 3, puis 10 | Rhinval (3), Portmer, Grandeville, Quaibleu ; puis Portmer (12), Grandeville (400), Quaibleu (60) | identique | identique (4, puis 3) |
| AC-5 | services 30, puis 60 | les 5 (Terrebasse 40) ; puis 4, sans Terrebasse | identique | identique |
| AC-6 | culture 60 | Rhinval (78), Portmer (83), Grandeville (100), Quaibleu (95) ; Terrebasse 36 écartée | identique | identique |
| AC-7 | soins 60, puis 75 | Rhinval (sans chiffre), Portmer (67), Grandeville (95), Quaibleu (74) ; puis Rhinval, Grandeville | identique | identique (4, puis 2) |
| AC-8 | âge 42, puis 50 | Rhinval (39,6), Grandeville (37,9) ; Quaibleu 42,0 écartée ; puis les 5 | identique | identique (2, puis 5) |
| AC-9 | mairie Gauche + commerces 60, restaurants 10, âge 50 | Grandeville seule ; Terrebasse : raison de mairie puis « Restaurants 2 : sous ton minimum de 10 », rien pour commerces ni âge | identique | identique (1 commune, « 4 choix ») |
| AC-10 | variante population 0, commerces 30 | Rhinval, Portmer, Grandeville, Quaibleu ; Terrebasse « Commerces : pas de chiffre, commune sans habitant » | identique | identique (4 communes) |

Aucun attendu de test ne s'écarte d'un critère.

### (2) Test jetable hors du dépôt
`contre-epreuve.test.ts`, dans le scratchpad de la session, lancé par Vitest avec une configuration elle aussi hors du dépôt ; il importe `src/domain/` et joint tout par code INSEE. « Test Files  1 passed (1) », « Tests  19 passed (19) ». Il vérifie :
- mes listes du tableau ci-dessus, en partant de l'adresse (lue par `lireAdresse`, évaluée, réécrite) ;
- les trois réécritures d'AC-16, **avec V1X80 donné comme métier connu** : `/?loyer=1200&vie=age:42` ; `/?loyer=1200&mairie=gauche&vie=restaurants:3&metier=V1X80` ; `/?loyer=1200` ;
- `vie=age:42` lu → `{ age: 42 }` ; sans ligne cochée (`?loyer=1200`, `vie=` vide, `vie=bars:3`, `vie=soins:10`, adresse vide) : `'vie' in reglages === false` ;
- sur Terrebasse, depuis `metier=V1X80:tous&vie=age:42,restaurants:3,commerces:75&mairie=gauche` : critères des raisons `bord, vie, vie, vie, metier`, et les trois textes exacts « Commerces 60 : sous ton niveau « Diversifiée » (75) », « Restaurants 2 : sous ton minimum de 3 », « Âge moyen 47,8 ans : au-dessus de ton plafond de 42 ans », avec U+00A0 avant chaque « : », avant « ans » et à l'intérieur des guillemets ;
- « 9 800 » avec U+00A0, « Restaurants 0 : sous ton minimum de 1 », les six lignes de Portmer ; aucune espace ordinaire avant « : » ni avant « ans » dans les textes de la tâche ;
- `resumeVieLocale` : « Peu importe », « 1 choix », une ligne + deux blocs de mairie = « 3 choix », AC-9 = « 4 choix » ;
- une commune de population 0 dont le fichier donnerait quand même des valeurs ne passe pas une ligne cochée.

Premier passage : 18 verts, 1 rouge **par une erreur de mon attendu** (j'attendais une espace insécable dans la raison de mairie ; ce texte, d'avant la tâche, a une espace ordinaire : vérifié dans `format.ts` au commit `cc45544`). Attendu corrigé, second passage : 19 verts.

### (3) Appels, imports, tâche 0b
- `git diff cc45544..HEAD -- src tests | grep -n "evaluer("` : la ligne de signature (retirée, ajoutée avec `vie?: VieLocale`) et 6 appels **ajoutés** dans `vieLocale.test.ts`. Aucun appel existant changé.
- `src/domain/vieLocale.ts` n'a aucune ligne `import` : il n'importe rien de `format.ts`. Ses 76 premières lignes (tâche 0b) sont intactes (+131 / 0).
- `scripts/data/vie_locale.test.ts` : ses 18 tests sont verts (dans les 119 de la vérification 3).

### (4) `url.test.ts` et `mairies.test.ts`
`git diff cc45544..HEAD -- src/domain/url.test.ts src/domain/mairies.test.ts | grep '^-'` ne rend que `--- a/…` deux fois : des ajouts seulement.

### En plus : la version construite, dans un navigateur
`dist/` de `2a3536d`, servi en local sur le port 4319 (4173 laissé libre, serveur arrêté ensuite), Chromium, toute requête hors de la machine coupée. Sortie : `captures/T1-verif-navigateur.txt`.

| Adresse ouverte | Adresse réécrite | « Vie locale » repliée | Liste |
|---|---|---|---|
| `/?loyer=1200&vie=commerces:75` | inchangée | « 1 choix » | 34 674 communes, comme sans `vie` |
| `/?loyer=1200&vie=age:42,age:50,commerces:50,bars:3` | `/?loyer=1200&vie=age:42` | — | 34 674 |
| `/?loyer=1200&metier=V1X80&vie=restaurants:3&mairie=gauche` | `/?loyer=1200&mairie=gauche&vie=restaurants:3&metier=V1X80` | — | 748 |
| `/?loyer=1200&vie=soins:10` | `/?loyer=1200` | — | 34 674 |
| `/?loyer=1200&mairie=gauche&vie=commerces:60,restaurants:10,age:50` | inchangée | « 4 choix » | — |
| `/?loyer=1200` | inchangée | « Peu importe » | 34 674 |

Aucune erreur de page. Le constructeur avait donc raison sur l'effet déjà visible : l'adresse garde `vie=`, la catégorie repliée compte les lignes, et rien ne filtre encore.

## Remarques
1. **Le test de la deuxième adresse d'AC-16 ne donne pas les métiers connus.** `url.test.ts` appelle `lireAdresse(search)` sans la liste des codes : V1X80 est gardé parce que, sans liste, tout code est gardé. Le résultat est juste (mon test avec la liste, et le navigateur sur les vraies données, donnent la même adresse), mais ce test ne prouverait pas qu'un métier inconnu est retiré. Le critère lui-même se joue sur la page, en tâche 4.
2. **État intermédiaire à ne pas mettre en ligne**, vérifié dans le navigateur : un lien avec `vie=commerces:75` affiche « 1 choix » sans qu'aucune pastille existe ni qu'aucune commune soit écartée. Le rapport le dit ; c'est ce que le plan demande entre la tâche 1 et la tâche 4.
3. **Clé des raisons dans la fiche** : `src/ui/Fiche.tsx` l. 36 donne la même clé « vie » à deux raisons de vie locale, alors que le plan demande que la clé porte la ligne. Sans effet aujourd'hui (la page ne passe pas encore les données à `evaluer`, donc aucune raison de vie locale n'est produite) ; le fichier est hors de la liste de la tâche et le rapport le signale pour la tâche 3. À ne pas oublier là-bas.
4. **Types et construction** : le rapport cite leurs lignes de résumé sans fichier de sortie. Je les ai relancés : mêmes lignes.
5. **Deux façons d'écrire l'espace avant « : » dans les raisons** : les raisons de vie locale ont une espace insécable (demandée par le plan), celle de la mairie, plus ancienne, une espace ordinaire. Dans la fiche de Terrebasse d'AC-9, les deux se suivront. Ce n'est pas de cette tâche ; à voir en tâche 5 si un test compare les raisons caractère par caractère.
6. **Charge de la machine** : 5,57 au lancement de ma suite, montée à 13 pendant Playwright (par Playwright lui-même, rien d'autre ne tournait). La suite est restée verte.

## Ce que cette vérification ne couvre pas
La page avec ses six lignes, ses pastilles et son bloc de fiche : rien de cela n'existe encore (tâches 2 à 5). Les quatre tests « vraies données » dépendent des valeurs servies : je les ai recoupés en lisant `public/data/vie-locale.json` à part, sans le code de la page (34 746 codes ; 1 946, 10 613 et 29 922 communes d'âge strictement sous 380, 420 et 500 dixièmes ; Saint-Véran commerces 30 et 9 restaurants ; Chamonix 104 restaurants ; âges d'Auch 453, Mende 422, Bordeaux 378, Le Havre 408, Les Sables-d'Olonne 533 ; six `null` pour 55039) : ce sont les attendus des tests. Un retrait décidé à la démo sur l'une de ces communes les changerait, comme le rapport le dit.
