# Relecture spec — vie locale
Statut : terminé

Suite de tests : Vitest 527 / 527 verts (29 fichiers) · check-tokens 51 fichiers, aucune valeur arbitraire · Playwright 572 verts, 55 sautés, 0 rouge (14,1 min), sortie `captures/relecture-npm-test.txt` (lancée à 14:19 sur 691454e par un agent neuf) ; relancé par moi à 14:37 : `npm run test:unit` 527 / 527, dont AC-11 à AC-14 et AC-20 · Données : `python3 -I scripts/data/vie_locale.py` relancé (14:34:59 → 14:36:18), code 0, 78 contrôles « ok », 0 « ÉCHEC », `public/data/vie-locale.json` réécrit à l'identique (sha256 `b9c78f32…8924` avant et après), `git status` sans fichier de code ni de données modifié · Périmètre : `git log 89aa192..HEAD` (59 commits, HEAD 691454e)

*Second relecteur (reprise du rapport, 2026-12-15) :* en-tête recontrôlé — les lignes de synthèse (`Tests 527 passed (527)`, `check-tokens : 51 fichier(s), aucune valeur arbitraire`, `55 skipped`, `572 passed (14.1m)`) sont bien dans `captures/relecture-npm-test.txt` ; `public/data/vie-locale.json` a sa date de 14:36:16 (relance du premier relecteur) et son sha256 vaut toujours `b9c78f327f33b9b8f3286f05953713c8aa0813f326b1f18e32823b50af848924` ; 59 commits dans la plage. L'en-tête tient.

## Résumé
- **0 Bloquant, 1 Majeur, 2 Mineurs.** Ce qui a été construit est bien ce que la spec décrit : les 20 critères ont chacun un vrai test qui passe et vérifie leurs valeurs ; les règles R64 à R71, les hypothèses qui décrivent un comportement et les règles « À respecter » du plan sont dans le code et justes ; aucun critère d'une tranche précédente ne tombe.
- Le Majeur porte sur une décision de la spec, pas sur le code : on ne compte que les restaurants « traditionnels » (D5), mais la page dit seulement « Restaurants ». Résultat : « aucun recensé » dans 181 villes de 2 000 habitants ou plus qui ont 3 restaurants ou plus (Bompas en a 11). **Décidé par Vincent à 14:55** : garder D5 et l'écrire dans la phrase des limites (corrigé ensuite).
- Détours : chaque preuve citée dans progress.md existe et date d'après le début de sa tâche ; deux tests existants modifiés, chacun expliqué, avec une raison qui tient face à la spec ; `acceptance.json` : seuls les drapeaux `passes` ont changé.
- Les 2 Mineurs : des exports inutiles et un type en double dans `vieLocale.ts` ; deux composants de « Services » dont le nom ne dit plus ce qu'ils font.

## Bloquant
Aucun. Les 20 critères ont un test qui porte leur numéro, qui passe dans la suite entière et qui vérifie leur « then » (tableau plus bas) ; les règles R64 à R71 sont dans le code et justes ; aucun critère d'une tranche précédente ne tombe.

*Second relecteur, règle par règle (code lu, pas seulement les tests) :*
- R64, H211, H212 : `LIGNES_VIE` (`src/domain/vieLocale.ts` l. 95-102) donne l'ordre, les pastilles (« Bonne » pour les soins, « 38 ans » avec une espace insécable) ; « Au moins » / « Sous » en titre visible qui décrit le groupe (`src/ui/VieLocale.tsx` l. 51 et 93) ; chaque ligne est un `role="group"` nommé par son titre (`Temps`, `src/ui/Services.tsx`).
- R65, H214 : poids et codes des commerces et des services (`scripts/data/vie_locale.py` l. 147-166) identiques au texte de H214 ; restaurants = A504 en 5610A seulement ; arrondissements rattachés ; outre-mer écarté ; population 0 → pas de chiffre.
- R66, H215, H216, H217, D11 : grilles et poids (l. 169-194) identiques à R66 (APL 25 + 10 + 10 + 5, temps 15 + 5 + 30) ; « pas de chiffre » si une APL manque ou si aucune sorte n'a de temps ; rangs à égalité sans compter l'une pour l'autre ; recalage des 4 communes du Cantal par les mouvements de type 21 ; un seul arrondi, en fractions exactes, moitié vers le haut (`entier`, l. 442). `round()` n'apparaît que dans un commentaire de `vie_locale.py` (celui de `sources.py` l. 220 date d'avant la tranche).
- R67, H218 : âge en dixièmes, `Y_GE100` compté 100, ligne COM de la ville pour Paris, Lyon, Marseille ; âge des Français calculé de la même façon et servi dans le fichier.
- R68, H222 : `raisonVie` (≥ pour les notes et les restaurants, strictement inférieur en dixièmes pour l'âge, sans chiffre → passe, population 0 → jamais) ; raisons placées après la mairie et avant les métiers dans `evaluer` (`src/domain/score.ts`) ; textes de `raisonVieTexte` identiques à R68.
- R69, H221 : bloc `FicheVieLocale` rendu après `FicheServices` (`src/ui/Fiche.tsx`), titre `h3` dans ses trois états, libellés par note aux bons seuils, « aucun recensé », milliers insécables, « (France : 42,0) » lu dans le fichier ; phrase des limites mot pour mot (test unitaire `vieLocale.test.ts` l. 387).
- R70, H223, H225 : `lireVie` retire noms et niveaux inconnus, garde la première entrée valide ; `vie` écrit entre `mairie` et `metier` ; trois mentions dans `src/ui/Mentions.tsx`, textes de H225.
- R71, H224 : sans `vie`, fichier demandé à la carte prête, à côté des services et sans les attendre, 15 s (`DELAI_DONNEES_MS`), état, compteur et « Réessayer » à lui (`src/App.tsx`) ; avec `vie`, dans le même `Promise.all` que les autres données.
- Plan, « À respecter » : clés du fichier dans l'ordre demandé (`fichier()`, `vie_locale.py` l. 660) ; champ `vie` retiré quand plus rien n'est coché (`avecVie`, `VieLocale.tsx` l. 57-62) ; une seule `filtresVie`, utilisée par l'évaluation, l'adresse et le résumé ; 7e paramètre facultatif d'`evaluer`, aucun appel existant changé ; `vieLocale.ts` n'importe rien ; aucune nouvelle zone `role="status"` ou `aria-live` (grep sur `src`) ; « Vie locale indisponible. » en `role="alert"` seulement en erreur ; lignes de la fiche en `dl`, phrase des limites en paragraphe ; aucun texte interdit.

## Majeur
[Majeur] « Restaurants : aucun recensé » dans 181 communes de 2 000 habitants ou plus où l'Insee compte au moins 3 restaurants « rapides » — le retour de démo « Bompas et Montigny-en-Gohelle » (progress.md) est un effet de masse, pas deux cas isolés.
  Où : `scripts/data/vie_locale.py` l. 167 (`RESTAURANT, TRADITIONNEL = 'A504', '5610A'`) ; texte de la fiche `src/domain/vieLocale.ts` l. 195.
  Preuve : lecture de `data-raw/bpe-2025/BPE25.zip` (sans réseau) : en métropole et outre-mer, 122 227 restaurants A504 codés 5610C (restauration rapide) contre 109 183 codés 5610A (traditionnels) ; Bompas (66021, 7 832 hab.) a 11 restaurants, tous 5610C ; Montigny-en-Gohelle (62587, 9 743 hab.) 4, tous 5610C ; 181 communes de 2 000 habitants ou plus (28 de 5 000 ou plus : Saint-Aubin-lès-Elbeuf, Courcelles-lès-Lens, Barlin, Houdain, Noyelles-sous-Lens…) ont 0 restaurant 5610A et au moins 3 en 5610C ; 411 des 5 397 communes de 2 000 habitants ou plus n'ont aucun 5610A.
  *Recompté par le second relecteur* (script à part, `scratchpad/restos.py`, jointure par code INSEE, arrondissements rattachés) : chiffres retrouvés à l'unité (en métropole seule : 115 374 en 5610C contre 106 052 en 5610A) ; les valeurs servies sont exactement le nombre de 5610A (0 écart sur les communes habitées) ; Houdain (62457) a 12 restaurants, tous 5610C. Fait nouveau : la part des « traditionnels » varie du simple au double selon le département (Ardennes 35 %, Pas-de-Calais 36 %, Oise 37 %, Essonne 37 % ; Paris 60 %, Savoie 64 % ; médiane 47 %) : le réglage pénalise surtout le Nord et l'Est, et 4 770 communes habitées ont au moins un restaurant (rapide ou cafétéria) mais « aucun recensé » dans la fiche.
  Ce n'est pas un défaut du code : il applique D5 et H214 à la lettre. Mais la ligne s'appelle « Restaurants », et ni la pastille, ni la fiche, ni la phrase des limites ne disent « traditionnels » : la fiche de Bompas dit « Restaurants : aucun recensé » alors que la même source y compte 11 restaurants. Avec « Au moins 1 » coché, ces 181 villes sont écartées.
  Correction (décision de Vincent) : soit garder D5 et l'écrire dans la phrase des limites (« restaurants traditionnels, hors restauration rapide ») ; soit compter 5610A + 5610C (D5 révisée).   Réf : D5, R65, R69, H221.
  **Décidé par Vincent (2026-12-15, 14:55), corrigé ensuite** : D5 est gardée (restaurants traditionnels seulement) et la phrase des limites de la fiche le dira : « Commerces, restaurants traditionnels (hors restauration rapide) et services : … ». À la correction : le test unitaire de H221 (`vieLocale.test.ts` l. 387) et la constante `LIMITES_VIE` recopiée dans `tests/e2e/vie-locale.spec.ts` l. 643 comparent la phrase mot pour mot ; H221 de details.md est à amender avec elle.

## Mineur
[Mineur] Exports inutiles et type en double dans `src/domain/vieLocale.ts` — sans effet pour l'utilisateur, mais du code à relire pour rien.
  Où : `vieLocale.ts` l. 16 (`ValeursVie`) et l. 57 (`ValeursVieFixture`, même définition `Record<CleVie, number | null>`) ; `FiltreVie` (l. 113) et `CleNote` (l. 169) exportés mais employés seulement dans ce fichier ; le champ `adresse` de `LIGNES_VIE` vaut toujours `cle`.
  Preuve : recherche de chaque nom exporté dans `src`, `tests`, `scripts` : `ValeursVie`, `FiltreVie`, `CleNote` n'ont aucun usage hors du fichier. Le type en double et le champ `adresse` ont déjà été vus par la simplification (gardés exprès : un test exige `adresse`).
  Correction : retirer `export` de `FiltreVie` et `CleNote` ; garder un seul des deux types de valeurs.   Réf : CLAUDE.md global, « Simplicité d'abord ».

[Mineur] Deux composants de « Services » servent désormais à la vie locale sous un nom qui ne le dit plus — un futur lecteur cherchera mal.
  Où : `Temps` (`src/ui/Services.tsx`), qui dessine aussi les pastilles « 1 / 3 / 10 », « 38 ans »… et les niveaux des notes ; `TempsIndisponibles` (`src/ui/FicheServices.tsx`), qui affiche aussi « Vie locale indisponible. » dans la catégorie et dans la fiche.
  Preuve : `src/ui/VieLocale.tsx` l. 7-8 et 107, `src/ui/FicheVieLocale.tsx` l. 3 et 31. Le renommage de `TempsIndisponibles` a été vu et écarté par la simplification (gain jugé trop faible).
  Correction : à la prochaine tranche qui touche ces fichiers, `Crans` et `FichierIndisponible` (ou équivalents), sans changer leur rendu.   Réf : plan, tâche 3 (« `Temps` accepte un libellé par cran »).

## Critères
| AC | Test | Passe ? | Couvre le « then » en entier ? |
|---|---|---|---|
| AC-1 | `tests/e2e/vie-locale.spec.ts:290` | oui, bureau et mobile | oui : adresse, place après « Cadre de vie », ordre des six lignes et des 18 pastilles, « Au moins » / « Sous » visibles, groupes nommés, aucune cochée, 5 communes Terrebasse en tête, « Peu importe » replié |
| AC-2 | `vie-locale.spec.ts:333` | oui, 2 projets | oui |
| AC-3 | `vie-locale.spec.ts:352` | oui, 2 projets | oui (dont « Diversifiée » décochée et la décoche de « Limitée ») |
| AC-4 | `vie-locale.spec.ts:472` | oui, 2 projets | oui |
| AC-5 | `vie-locale.spec.ts:490` | oui, 2 projets | oui |
| AC-6 | `vie-locale.spec.ts:504` (+ `:850`) | oui, 2 projets | oui avec le test l. 850 : les notes entre parenthèses (78, 83, 100, 95) sont lues dans la fiche par le test hors critère l. 850, pas dans le test d'AC-6 (décision de l'orchestrateur, déjà écrite) |
| AC-7 | `vie-locale.spec.ts:695` (+ `:850`) | oui, 2 projets | oui (même remarque pour 67, 95, 74) |
| AC-8 | `vie-locale.spec.ts:514` (+ `:850`) | oui, 2 projets | oui (même remarque pour 39,6 et 37,9) |
| AC-9 | `vie-locale.spec.ts:532` (+ `:850`) | oui, 2 projets | oui : adresse, 1 commune, « 4 choix », raison de mairie puis « Restaurants 2… » consécutives, ni commerces ni âge |
| AC-10 | `vie-locale.spec.ts:721` | oui, 2 projets | oui |
| AC-11 | `scripts/data/vie_locale.test.ts:145` | oui (Vitest) | oui ; « 97101 ignorée » vérifié indirectement (une ligne de métropole hors carte arrêterait le script) et par le test voisin l. 164 |
| AC-12 | `vie_locale.test.ts:293` | oui | oui (83, 36, 78, R et V sans chiffre) |
| AC-13 | `vie_locale.test.ts:385` | oui | oui (rangs Y, T, U, X, V, W, Z, S ; notes 38, 25, 48 ; arrêt nommé ; population 0) |
| AC-14 | `vie_locale.test.ts:177` | oui | oui |
| AC-15 | `vie-locale.spec.ts:745` | oui, 2 projets | oui, plus les insécables |
| AC-16 | `vie-locale.spec.ts:555` | oui, 2 projets | oui ; la 2e adresse passe par la page avec la fixture d'emploi (V1X80 connu) |
| AC-17 | `vie-locale.spec.ts:591` | oui, 2 projets | oui (bureau : dernier bloc avant le compte ; 390 px : dernier élément des deux onglets) |
| AC-18 | `vie-locale.spec.ts:768` | oui, 2 projets | oui, sauf la forme : la réponse est retenue à la main au lieu d'un retard de 3 s (déjà signalé par le vérificateur de la tâche 5, refait à part avec un vrai délai) |
| AC-19 | `vie-locale.spec.ts:907` | oui en [mobile] ; sauté en [bureau] (voulu, test de téléphone) | oui |
| AC-20 | `vie_locale.test.ts:468` | oui | oui (34 746 lignes, 7 communes × 4 valeurs, 1 946 / 10 613 / 29 922, 6 villages, 4 communes du Cantal, 42,0) |

Les 20 drapeaux `passes: true` d'`acceptance.json` correspondent chacun à un test réel qui passe.

*Second relecteur :* numéros de ligne des 20 tests retrouvés à l'identique ; « then » relus face au code des tests d'AC-1, AC-2, AC-9, AC-15, AC-16, AC-17, AC-18 et AC-20 : le tableau tient. `git diff 89aa192..HEAD -- docs/specs/2026-11-27-vie-locale/acceptance.json` ne change que les 20 lignes `passes` (aucun `given / when / then` touché).

## Ne change pas
Suite entière du 2026-12-15 (14:19 → 14:33, 691454e) : 0 rouge, aucun test instable, et **aucun test sauté dans les deux projets à la fois** (304 tests distincts relus dans la sortie : chacun des 55 sautés passe dans l'autre format). Les critères des tranches précédentes listés dans le plan (loyer-mer, interface-telephone, proches, immobilier, cadre-de-vie, proches-fiables, mairies et le test de H48 `mairies.spec.ts:343`, emploi, services, recherche-et-mer) passent donc tous ; ceux qui sont en tests unitaires sont dans les 527 verts. `public/data/services.json`, `scripts/data/services.py` et `scripts/data/services-extrait.sql` : absents de `git diff 89aa192..HEAD`.

*Second relecteur :* recompté par un script sur la sortie : 304 tests distincts, 51 sautés distincts (55 sauts), aucun qui ne soit vert dans un autre projet. L'affirmation tient.

## Détours et preuves
**Preuves citées dans progress.md** : les 35 fichiers relus (captures T0a à T6, simplification, relecture, `credibilite-vie-locale.md`) existent tous et chacun est daté (date du fichier et date de son premier commit) après le début de sa tâche. Exemples : `T0a-comparer-extraits.txt` 21:17 pour un début à 20:51 ; `T1-tests-domaine.txt` 2026-12-01 20:16 pour une relance à 20:15 ; `T2-verif-navigateur.txt` 2026-12-01 23:19 pour un début à 21:35 ; `T6-verif-npm-test.txt` 13:14 pour une relance à 13:00 ; `relecture-npm-test.txt` 14:34. Une nuance, sans effet : `T3-categorie-390x844-diversifiee.jpg` et `T3-categorie-1440-entiere.png` (2026-12-04 22:57) viennent du premier constructeur de la tâche 3, coupé ensuite ; la hauteur a été remesurée par le vérificateur sur le code final (`T3-verif-mesure-page.txt`, 2026-12-13 20:49).

**Détours lus dans `git log 89aa192..HEAD`** : aucune annulation (`revert`) ; six reprises après coupure (réseau, veille, limite d'usage), chacune écrite dans progress.md. Fichiers hors des listes des tâches du plan, tous expliqués : des leçons dans `docs/solutions/` (tâches 0a à 3) ; `docs/specs/2026-11-27-vie-locale/mesures.md` (8dacc2e, une note de l'orchestrateur sur des comptes par sorte, déjà dans « Décisions prises à la place de Vincent ») ; `docs/specs/INDEX.md` (index régénéré) ; `STATE.md` (f2a5a6b, décisions de Vincent du 2026-12-14 sur la vitesse et les échéances). Rien dans `src`, `tests` ou `scripts` hors des listes du plan.

**Tests existants modifiés** (`git diff --stat --diff-filter=MDR 89aa192..HEAD -- tests src scripts`) :
- `tests/e2e/services.spec.ts` (+7 −2) : seule l'aide `sousChomage` change ; elle s'arrête au titre « Vie locale ». Expliqué dans progress.md → « Preuves » (tâche 5). La raison tient : R69 met le bloc en fin de fiche, le tableau d'impact de details.md l'avait prévu, et Vincent l'a accepté au plan.
- `tests/e2e/lib/carte.ts` (+8 −0) : ajouts seuls (`vieLocaleJson` et sa route), comme l'autorise le plan ; écrit dans la ligne de la tâche 2.
- `src/domain/url.test.ts` (+67 −0) et `src/domain/mairies.test.ts` (+18 −0) : ajouts seuls, nouveaux blocs de tests (R70, H213) ; aucune assertion existante touchée ; écrit dans la ligne de la tâche 1.
- `tests/e2e/vie-locale.spec.ts` est nouveau dans la plage, mais un de ses tests (R71 en erreur, tâche 2) a été changé en tâche 3 : expliqué dans « Preuves ». La raison tient : H211 met les six lignes devant la mairie ; le test vérifie toujours l'erreur et « Réessayer » sous le titre, avant toute ligne, et vérifie en plus que la mairie suit (relu, l. 122-172).
- La phrase « Tâches 0a à 2, 4 et 6 : aucun » de « Preuves » est juste si l'on compte seulement les changements de lignes existantes : les ajouts des tâches 1 et 2 sont écrits dans leurs lignes de tâche.

Déjà connu, non compté ici : le test hors critère `vie-locale.spec.ts:831` (fiche de Montcher) peut tomber sur une machine chargée ; sa correction est prévue après les relectures (progress.md).

## Ce qui est bien fait
- Les calculs de données sont exacts et se défendent seuls : fractions et `Decimal` au lieu de nombres à virgule, un seul arrondi, 78 contrôles qui arrêtent le script au moindre écart (empreintes, comptes de la spec, valeurs d'AC-20, 14 rangs connus, poids du fichier) ; relancé, il réécrit le fichier octet pour octet.
- Les tests portent les valeurs de la spec, pas celles relevées sur le code : chaque test de critère lit l'adresse, la liste, les raisons et la fiche attendues, et la phrase des limites est comparée mot pour mot au texte de H221.
- Les accords du plan sont tenus à la ligne près : `carte.ts` ne reçoit que des ajouts, `services.spec.ts` ne change que `sousChomage`, `acceptance.json` ne change que ses drapeaux `passes`, les fichiers des services ne bougent pas d'un octet.
- Le code de la page suit les modèles existants (services) sans rien casser : un seul point d'entrée pour les filtres (`filtresVie`), un 7e paramètre facultatif, aucun appel existant touché, aucune nouvelle zone d'annonce.
- progress.md est honnête : coupures, rouges isolés, choix faits à la place de Vincent et leur coût sont tous écrits ; les preuves citées existent.

## Non jugé
- Le rendu et la mise en page (formes A et B, bloc de la fiche, captures) : relecture de design (`review-design.md`). L'usage au toucher et au clavier : `qa.md`.
- La hauteur ajoutée à 390 px (333 px, H226), le poids du fichier (206 715 octets en `brotli -q 3`, H224) et la vitesse de réaction (H163) : pas remesurés par moi ; je me fie aux mesures des vérificateurs des tâches 3, 0c / 6 et 4.
- Les notes de culture et de soins sur les vraies données : pas recalculées de façon indépendante par moi (le vérificateur de la tâche 0c l'a fait sans écart ; le script les contrôle) ; seuls les restaurants ont été recomptés.
- `sources.py --vie-locale` et l'extraction DuckDB : pas relancés (réseau, 14 Go).
- La crédibilité des notes (tableau de la tâche 0d) : pas reconfrontée ; jugée par Vincent à la démo.
- La version en ligne : la tranche n'est pas poussée.
- La correction décidée par Vincent à 14:55 (phrase des limites) : pas encore faite au moment de cette relecture, donc pas vérifiée.
