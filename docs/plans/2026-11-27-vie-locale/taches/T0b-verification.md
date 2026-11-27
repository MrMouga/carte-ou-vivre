# Vérification de la tâche 0b — Commerces, restaurants, services et âge de chaque commune
2026-11-27, 21:38 → 21:47 · vérificateur neuf, sans lien avec le constructeur · rapport vérifié : [T0b.md](T0b.md) · commit vérifié : `946e526` (après `095c51f`)

## Verdict
**Confirmé.** Aucune affirmation du rapport n'a pu être réfutée, et les neuf vérifications passent.
- Le fichier servi est juste **à l'octet près** : recalculé par un script à moi, écrit sans lire celui du constructeur, les 34 746 communes × 4 valeurs sont identiques (0 écart sur 138 984 valeurs).
- Les deux suites relancées donnent les mêmes lignes que le rapport.
- **Un point reste à trancher par l'orchestrateur ou Vincent, pas par moi** : un tableau de `mesures.md` (communes avec au moins une boulangerie, une boucherie…) est faux de 33 à 42 communes par sorte. Le constructeur l'a vu, mesuré, signalé en tête de son rapport, et a continué. J'ai refait sa mesure : son explication est exacte. Ce tableau n'est contrôlé ni par le plan, ni par un critère, ni par une règle ; aucune valeur servie n'en dépend. Détail au point 8.

## 1. Rapport, commits, état du dépôt — passe
- Sections du rapport : les mêmes que T0a.md (À lire d'abord, Ce que l'utilisateur peut faire, Critères, Preuves, Conditions d'arrêt, Suite de tests, Décisions, Fichiers hors liste, Tests existants modifiés, Pour la tâche 0c, Leçons).
- `git log --oneline 095c51f..HEAD` → une ligne : `946e526 feat(vie-locale): tâche 0b — commerces, restaurants, services et âge de chaque commune dans vie-locale.json (comptes et AC-20 identiques)`. Le rapport annonce « un seul commit après 095c51f » : exact.
- `git status --short` → ` M docs/journal.md` et mes sept fichiers `captures/T0b-verif-*.txt` (non suivis). Rien d'autre. `progress.md` n'est pas modifié.

## 2. Suites relancées — passe, lignes identiques au rapport
| Commande | Ma ligne de résumé | Rapport | Sortie complète |
|---|---|---|---|
| `npm run test:unit` (21:38:10) | « Test Files  29 passed (29) » · « Tests  475 passed (475) », code 0 | les mêmes | `captures/T0b-verif-test-unit.txt` |
| `npm run typecheck` | `tsc --noEmit -p .`, code 0, aucune erreur | le même | `captures/T0b-verif-typecheck.txt` |

« 462 au départ, 13 nouveaux » : `progress.md` dit 462 au départ ; les deux fichiers de tests n'existaient pas à `095c51f` et contiennent 9 + 4 tests ; aucun fichier de test existant n'a changé. 462 + 13 = 475.

## 3. Critères AC-11 et AC-14 — passe
`grep -rn "AC-11\|AC-14" scripts/data src tests` : pour cette tranche, `scripts/data/vie_locale.test.ts` l. 72 (AC-11) et l. 104 (AC-14). Lancés seuls (`npx vitest run scripts/data/vie_locale.test.ts -t "AC-11"`, puis `-t "AC-14"`) : « Tests  1 passed | 8 skipped (9) » chacun, code 0 (`captures/T0b-verif-ac-seuls.txt`).

Lecture des tests, face au « then » de chaque critère :
- **AC-11** : le test lit les lignes, les populations et la table des arrondissements dans la fixture d'`acceptance.json`, lance le vrai script, et compare les trois valeurs de X (90, 2, 85), Y (60, 2, 40), W (60, 1, 0), S (0, 0, 0), V (trois `null`) ; il vérifie que le fichier n'a que cinq codes (ni 97101 ni les arrondissements). Le « then » est couvert en entier.
- **AC-14** : X 403, Y 425, W 400, S `null` (pas de ligne COM), V `null`. Couvert en entier, avec une nuance : dans la fixture, V est à la fois « population 0 » et « sans ligne COM » ; le test qui porte l'id ne sépare donc pas les deux cas. Le test suivant (« R67 : population 0 → pas de chiffre même avec des lignes d'âge », construit hors fixture) le fait. Limite de la fixture, pas du test.
- **Les tests ont-ils des dents ?** J'ai refait l'essai du constructeur sur une copie hors du dépôt (troncature au lieu de l'arrondi, tous les A504 comptés) : « Tests  5 failed | 4 passed (9) », AC-11 « restaurants: 4 » au lieu de 2, AC-14 « age: 402 » au lieu de 403. Exactement ce que dit le rapport (`captures/T0b-verif-fautes-volontaires.txt`).

## 4. Fichiers de preuve — passe
Tous existent et sont datés après le début de la tâche (21:25 ; commit précédent à 21:23:52) : `T0b-entetes.py` 21:25:34, `T0b-sortes-arrondissements.py` 21:32:42, `.txt` 21:33:21, `T0b-relire-fichier-servi.mjs` 21:33:33, `.txt` 21:34:48, `T0b-sortie-vie-locale.txt` 21:34:43, `T0b-entetes.txt` 21:35:04. La sortie du script est postérieure à la dernière modification du script (21:34:06) et du test (21:33:45).

Ouverts et comparés :
- `T0b-sortie-vie-locale.txt` : 36 lignes « ok », 0 « ÉCHEC » (comptées par `grep -c`). **Refait** : le script du dépôt, copié octet pour octet dans un dossier hors du dépôt (pour ne pas réécrire le fichier servi), donne une sortie identique ligne pour ligne, code 0, et écrit un fichier de même empreinte `f62b3816…7d56` (`captures/T0b-verif-sortie-script.txt`).
- `T0b-relire-fichier-servi.txt` : Auch `100, 42, 100, 453`, Saint-Véran `30, 9, 20, 511`, 34 746 communes. Refait avec mon propre script (point 9 d).
- `T0b-sortes-arrondissements.txt` : refait (point 8).
- `mesure-tache-0.md`, section « Tâche 0b » : la sortie des contrôles, les comptes et le poids y sont (preuve attendue par le plan).
- Poids : 1 011 044 octets, 177 516 en `gzip -9`, 134 591 en `brotli -q 3`, sha256 `f62b381604d927b8b62b4b9c001c17680baa4acd4d43f34b4bba6f7730a87d56` — les quatre remesurés, identiques.

## 5. Fichiers hors de la liste de la tâche — passe
`git diff --stat 095c51f..HEAD` : 17 fichiers, 1 217 lignes ajoutées, aucune retirée. Sept sont ceux de la tâche. Les dix autres (7 captures `T0b-*`, `taches/T0b.md`, la leçon de `docs/solutions/` et son index) sont tous nommés et expliqués dans le rapport.

## 6. Tests existants modifiés — passe (aucun)
`git diff --stat --diff-filter=MDR 095c51f..HEAD -- tests src scripts` → vide. `git diff --name-status` : seuls `mesure-tache-0.md` et `docs/solutions/README.md` sont « M », tout le reste est « A ». Aucun `.skip`, `.only`, `.fixme`, `.todo` dans les deux nouveaux fichiers ; la suite entière ne compte aucun test sauté.

## 7. Intouchables — passe
`git diff --quiet 095c51f..HEAD -- public/data/services.json scripts/data/services.py scripts/data/services-extrait.sql docs/specs` → code 0 (et code 0 aussi sur l'arbre de travail). Dernier commit d'`acceptance.json` : `9e40db5` (la spec), avant la tâche. `data-raw/services-carreaux.csv.gz` : `5a901bf3…5923`, inchangé.

## 8. Conditions d'arrêt — passe ; un écart hors liste à trancher
Condition du plan : « un compte ou une valeur d'AC-20 différents ». Les comptes que le plan liste (sortie 3), refaits sur le fichier servi **et** sur mon recalcul :

| | Plan | Fichier servi | Mon recalcul |
|---|---|---|---|
| commerces : `null`, à 0, ≥ 30, ≥ 60, ≥ 75 | 6 · 18 526 · 14 419 · 7 041 · 4 490 | identique | identique |
| services | 6 · 14 882 · 11 895 · 4 687 · 3 107 | identique | identique |
| restaurants : ≥ 1, ≥ 3, ≥ 10 | 14 066 · 5 062 · 1 598 | identique | identique |
| âge, dixièmes, strictement sous 380, 420, 500 | 1 946 · 10 613 · 29 922 | identique | identique |
| 7 communes d'AC-20, 4 colonnes | 28 valeurs | identiques | identiques |

Aucune condition listée n'était atteinte.

**L'écart hors liste.** `mesures.md` (spec) donne un tableau « Communes avec au moins un » par sorte de commerce, et demande en bas de page « les comptes ci-dessus, à l'identique ». Ce tableau ne se retrouve pas avec la règle R65 :

| Sorte | mesures.md | Avec R65 (mon recalcul) | Codes tels que publiés, arrondissements un par un (ma mesure) |
|---|---:|---:|---:|
| B207 boulangerie | 12 614 | 12 572 | 12 614 |
| B202 épicerie | 7 793 | 7 751 | 7 793 |
| B201 supérette | 2 579 | 2 537 | 2 579 |
| B204 boucherie | 6 877 | 6 835 | 6 877 |
| B209 boissons | 3 622 | 3 582 | 3 622 |
| B208 primeur | 2 824 | 2 782 | 2 824 |
| B210 autres | 4 089 | 4 047 | 4 089 |
| B206 poissonnerie | 1 269 | 1 236 | 1 269 |

Ma mesure (`captures/T0b-verif-relire-et-sortes.txt`, script à moi) confirme l'explication du constructeur à l'unité : `mesures.md` a compté les 45 arrondissements de Paris, Lyon et Marseille un par un, alors qu'il dit les avoir rattachés à leur ville.

Mon jugement, à confirmer par l'orchestrateur : **ce n'est pas la condition d'arrêt du plan.** Le plan énumère les comptes à contrôler (il en a même recalé deux par rapport à `mesures.md`) et ce tableau n'y est pas ; ces huit nombres ne sont cités nulle part ailleurs (ni spec.md, ni details.md, ni acceptance.json, ni le plan : cherché par `grep`) ; aucune note ni aucun critère n'en dépend. Lecture inverse possible : si « un compte différent » veut dire « n'importe quel compte de mesures.md », la condition était atteinte et le constructeur aurait dû s'arrêter avant de commiter ; il n'y aurait de toute façon rien à refaire dans le code. Dans les deux lectures, **le tableau de mesures.md est à corriger par Vincent** (ou à étiqueter « arrondissements comptés à part ») : le constructeur n'y a pas touché, à raison.

## 9. Contre-épreuve — passe, 0 écart
Script jetable écrit **sans lire `scripts/data/vie_locale.py`** (lu seulement après), à partir de `BPE25.zip` et du zip du recensement, règles R65, R67, H214 de details.md ; populations lues dans `communes.json`. Sortie : `captures/T0b-verif-contre-epreuve.txt` (37 s). Lu : 2 921 770 équipements, tous de 2025 ; 2 829 155 en métropole, aucun hors de la carte.

**(a) Douze communes : mon recalcul | fichier servi** (commerces, restaurants, services, âge en dixièmes)
| Commune | Recalcul | Servi |
|---|---|---|
| Auch 32013 | 100, 42, 100, 453 | identique |
| Le Havre 76351 | 100, 255, 100, 408 | identique |
| Les Sables-d'Olonne 85194 | 100, 129, 100, 533 | identique |
| Mende 48095 | 100, 22, 100, 422 | identique |
| Chamonix-Mont-Blanc 74056 | 85, 104, 100, 450 | identique |
| Saint-Véran 05157 (160 hab.) | 30, 9, 20, 511 | identique |
| Bordeaux 33063 | 100, 953, 100, 378 | identique |
| Paris 75056 | 100, 12 553, 100, 406 | identique |
| Lyon 69123 | 100, 1 854, 100, 375 | identique |
| Marseille 13055 | 100, 1 670, 100, 406 | identique |
| L'Abergement-de-Varey 01002 (270 hab.) | 0, 0, 0, 411 | identique |
| Rochefourchat 26274 (2 hab.) | 0, 0, 0, 463 | identique |

Au-delà des douze : **les 34 746 communes comparées une à une, 0 écart.**

**(b) Comptes par seuil** : tableau du point 8, identiques.

**(c)** `culture` et `soins` : `null` partout (34 746 chacun). `codes` : égal à la liste de `communes.json`, même ordre. Les 6 villages (55039, 55050, 55139, 55189, 55239, 55307) : six `null` chacun ; ce sont les seules communes de population 0 et les seules à avoir un `null` dans les quatre colonnes calculées. `age_france` : 420 (entier) ; recalculé : 420 (42,034 ans avant arrondi). Clés du fichier dans l'ordre du plan ; valeurs toutes entières ou `null`.

**(d)** `lireVieLocale` relit le fichier servi sans erreur (script jetable hors du dépôt, `captures/T0b-verif-relire-et-sortes.txt`) : 34 746 communes, tous les codes de la carte présents, 0 écart entre chaque valeur lue et le tableau brut, `ageFrance` 420. Le test du dépôt « le fichier servi, lu par lireVieLocale… » fait la même lecture et passe.

## Remarques (aucune ne change le verdict)
1. **mesures.md à corriger par Vincent** (point 8). Ses tableaux « présence dans la commune » pour la culture et les soins (bibliothèque 13 861, pharmacie 8 048…) ont très probablement le même défaut : à savoir avant la tâche 0c, pour ne pas le redécouvrir.
2. Heures du rapport : « Fin 21:39 », alors que le rapport a été écrit à 21:37:22 et le commit fait à 21:37:33. L'heure de fin est une estimation, pas une mesure. Sans effet.
3. Deux affirmations ne peuvent plus être reproduites après coup, et ne sont pas contredites : « rouge avant le code » et « même empreinte qu'au premier lancement de 21:31 ».
4. En mode de test, sans `--extrait-ages`, le script écrit `age_france: null`, que `lireVieLocale` refuse. Aucun test d'aujourd'hui ne lit un tel fichier ; la tâche 0c (extraits de temps et d'APL seuls) tombera dessus si elle relit sa sortie avec `lireVieLocale`.
5. Le constructeur a ajouté une option `--communes` et cinq contrôles avec arrêt de plus que le plan ; tous déclarés dans « Décisions ». Rien à redire.
6. Je n'ai pas lancé `python3 -I scripts/data/vie_locale.py` dans le dépôt (il réécrit le fichier servi, ce que mes limites interdisent) : lancé sur une copie hors du dépôt, même sortie, même empreinte.

## Ce que j'ai écrit
Ce rapport ; `captures/T0b-verif-test-unit.txt`, `T0b-verif-typecheck.txt`, `T0b-verif-ac-seuls.txt`, `T0b-verif-contre-epreuve.txt`, `T0b-verif-relire-et-sortes.txt`, `T0b-verif-fautes-volontaires.txt`, `T0b-verif-sortie-script.txt` ; des scripts jetables dans le scratchpad de la session. Rien d'autre : ni code, ni test, ni donnée servie, ni plan, ni spec ; aucun commit, aucun téléchargement.
