# Vérification de la tâche 0c — Culture et soins, et le fichier final
Vérificateur neuf · 2026-11-27, 22:16 à 22:30 · rapport vérifié : `taches/T0c.md` · commits `8dacc2e..b3b8ae6`

## Verdict
**Confirmé.** Je n'ai réfuté aucune affirmation du rapport. Mon recalcul indépendant (script écrit sans lire `vie_locale.py`) retrouve la note de culture et la note de soins du fichier servi pour **les 34 746 communes, sans un seul écart**, donc aussi pour les 8 communes demandées. Trois points à connaître, aucun n'est un défaut du constructeur : voir « Remarques ».

## Les 9 vérifications
| # | Vérification | Résultat | Preuve |
|---|---|---|---|
| 1 | Sections du rapport, commits, dépôt propre | passe, avec une réserve | Le rapport a les mêmes sections que `T0b.md`. `git log --oneline 8dacc2e..HEAD` : `bf960df` (le travail) et `b3b8ae6` (le rapport). `git status --short` : `docs/journal.md` et **`docs/specs/INDEX.md`** modifiés (réserve, remarque 1) ; rien d'autre que mes propres sorties. |
| 2 | Suites relancées | passe | `npm run test:unit` : « Test Files  29 passed (29) », « Tests  484 passed (484) » — mêmes lignes que le rapport. `npm run typecheck` : `tsc --noEmit -p .`, code 0. Sorties : `captures/T0c-verif-test-unit.txt`, `captures/T0c-verif-typecheck.txt`. |
| 3 | AC-12, AC-13, AC-20 : un test à leur nom, vert, qui vérifie tout le « then » | passe | Les trois sont dans `scripts/data/vie_locale.test.ts` (l. 293, 385, 468), lancés seuls : chacun « 1 passed | 17 skipped » (`captures/T0c-verif-ac-seuls.txt`). Lecture des tests ci-dessous. |
| 4 | Fichiers de preuve | passe | Les 11 fichiers `captures/T0c-*` cités existent, datés de 21:52 à 22:14 (tâche commencée à 21:48). Ouverts : `T0c-sortie-vie-locale.txt` (78 lignes « ok », aucun échec, code 0, les 14 rangs, les 4 communes du Cantal, les poids), `T0c-relire-fichier-servi.txt`, `T0c-comparer-colonnes.txt`, `T0c-fautes-volontaires.txt` (« 4 failed | 14 passed (18) », 82 au lieu de 83), `T0c-tests-rouges-avant-le-code.txt` (« 8 failed | 9 passed (17) », « 15031: expected null not to be null »), `T0c-sonde-apl.txt`. Ils montrent ce que le rapport dit. |
| 5 | Fichiers hors de la liste de la tâche | passe | `git diff --stat 8dacc2e..HEAD` : 19 fichiers. Hors liste : les 11 fichiers de `captures/`, `taches/T0c.md`, les 2 fichiers de `docs/solutions/`. Tous nommés et expliqués dans le rapport. |
| 6 | Tests existants modifiés | passe | Un seul fichier de tests touché, `scripts/data/vie_locale.test.ts` : 2 lignes retirées (le commentaire et la signature de l'aide `calculer`, renommée `executer`), le reste est de l'ajout ; 9 tests avant, 18 après ; aucun titre ni valeur attendue des 9 tests de la tâche 0b changé. Aucun `.skip`, `.only`, `.fixme` dans les tests unitaires. Le rapport le dit tel quel. |
| 7 | Intouchables | passe | `git diff --quiet 8dacc2e..HEAD -- public/data/services.json scripts/data/services.py scripts/data/services-extrait.sql docs/specs` → code 0. `acceptance.json` : aucun changement, ni dans les commits ni dans le dossier de travail (AC-12, AC-13, AC-20 encore à `passes: false`, c'est à /build de les passer). `data-raw/services-carreaux.csv.gz` : sha256 `5a901bf3…5923`, inchangé. |
| 8 | Conditions d'arrêt | aucune atteinte | Valeurs d'AC-20 exactes ; plus grand écart des rangs tous âges 0,043 (limite 0,1) ; 206 715 octets en `brotli -q 3` (limite 250 000) ; 7 communes habitées sans note de soins, 4 sans note de culture (limite 50). Recomptés par moi. |
| 9 | Contre-épreuve | passe | Ci-dessous ; sortie entière : `captures/T0c-verif-contre-epreuve.txt`. |

## Lecture des trois tests de critère
- **AC-12** : vérifie X 83, Y 36, S 78, R sans chiffre, V (population 0) sans chiffre, avec les temps de la fixture et le patrimoine compté par présence. Tout le « then » y est. Le cas « R sans chiffre malgré un patrimoine dans la commune » est dans le test voisin « R66 : sans temps pour aucune sorte… » (dans la fixture, R n'a pas de patrimoine).
- **AC-13** : vérifie les huit rangs (Y 0 ; T 0,17 et U égale à T ; X 0,20 et V égale à X ; W 4,57 ; Z 89,49 ; S sans rang), les mêmes rangs pour les trois autres professions, les notes X 38, Y 25, V 48, S sans chiffre, l'arrêt avec le code de la commune (deux cas), et la commune de population 0. Tout le « then » y est. Une limite, qui vient de la fixture et non du test : le rang de W (4,57) est le même que l'on pondère ses arrondissements par la population standardisée ou par la population totale ; c'est le test hors critère « H217 … » qui tranche entre les deux.
- **AC-20** : sur le vrai fichier, lu par `lireVieLocale` : 34 746 communes et chaque code de `communes.json` présent ; les 7 communes × 4 valeurs ; les trois comptes d'âge 1 946 / 10 613 / 29 922 ; les 6 villages à six `null` ; une note de soins (de 0 à 100) pour 15031, 15035, 15047, 15171 ; `age_france` 420. Toutes les valeurs du « then » y sont.

## Contre-épreuve (vérification 9)
Script jetable `contre_epreuve.py` (dans le scratchpad de la session, hors dépôt), écrit d'après R66, H214 à H217, D11 et les précisions (a) à (e) du plan, **avant** d'ouvrir `scripts/data/vie_locale.py`. Il lit `data-raw/vie-locale-carreaux.csv.gz` (2 342 797 lignes), les quatre classeurs de la Drees (feuille « APL 2024 », en-tête trouvé ligne 9, colonnes repérées par leur titre, nombres lus en décimaux exacts), `v_mvt_commune_2025.csv` et `communes.json`. Calcul en fractions exactes, arrondi une seule fois.

| Commune | Temps des 18 sortes | Culture recalculée / servie | Soins : part d'APL + part de temps = note / servie |
|---|---|---|---|
| Auch 32013 | identiques à la sortie du constructeur | 95 / 95 | 25,01 + 49,80 = 74,81 → 75 / 75 |
| Mende 48095 | identiques | 95 / 95 | 28,90 + 48,20 = 77,10 → 77 / 77 |
| Saint-Véran 05157 | identiques | 45 / 45 | 3,22 + 15,00 = 18,22 → 18 / 18 |
| Bordeaux 33063 | identiques (conservatoire 10,8 min → 11) | 98,75 → 99 / 99 | 46,11 + 50,00 = 96,11 → 96 / 96 |
| Paris 75056 (20 arrondissements réunis) | — | 100 / 100 | 36,71 + 50,00 = 86,71 → 87 / 87 |
| Chamonix-Mont-Blanc 74056 | identiques | 80 / 80 | 39,62 + 45,40 = 85,02 → 85 / 85 |
| Celles 15031 (rang de 15141, D11) | — | 76,25 → 76 / 76 | 23,78 + 35,20 = 58,98 → 59 / 59 |
| L'Île-d'Yeu 85113 | 6 sortes sur 18 ont un temps | 70 / 70 | 20,22 + 25,00 = 45,22 → 45 / 45 |

**Aucun écart d'un point.** Les temps arrondis, les temps exacts et les quatre rangs de chaque commune sont dans `captures/T0c-verif-contre-epreuve.txt`. Le même script, étendu à toute la carte : **0 écart de culture et 0 écart de soins sur 34 746 communes**.

Sur le fichier servi :
- notes de commerces, services, culture entre 0 et 100, soins entre 3 et 100, toutes entières ;
- les 6 villages sans habitant : six `null` chacun ;
- note de soins pour 15031 (59), 15035 (55), 15047 (51), 15171 (54) ;
- les quatre colonnes de la tâche 0b (et `codes`, `age_france`) : 0 différence avec `git show 8dacc2e:public/data/vie-locale.json`, colonne par colonne ;
- communes habitées sans note de culture : 4 (Suzan, Villefranche-le-Château, Île-de-Sein, Île-Molène) ; sans note de soins : 7 (les mêmes, plus Île-d'Aix, Île-de-Batz, Hœdic) ;
- poids : 872 529 octets bruts, 242 844 en `gzip -9`, **206 715 en `/opt/homebrew/bin/brotli -q 3`** ; sha256 `b9c78f32…8924` : les nombres du rapport.

Fonction de rang appliquée à la colonne tous âges des généralistes : les 14 rangs de mesures.md sont retrouvés, plus grand écart 0,043 (La Rochelle 94,558 pour 94,6 ; Paris 89,543 pour 89,5).

Sorties : `captures/T0c-verif-contre-epreuve.txt`, `captures/T0c-verif-fichier-et-git.txt`.

## Remarques (aucune n'est un échec)
1. **`docs/specs/INDEX.md` est modifié et non commité.** La vérification 1 demandait un dépôt propre hors `journal.md` et `progress.md`. Ce fichier est un index généré par studio ; il a été régénéré à 21:48:13, deux secondes avant le commit `8dacc2e` de la tâche 0b (il marque AC-11 et AC-14 « passe »), donc avant le début de la tâche 0c. Le constructeur ne l'a pas touché et le signale dans son rapport. À commiter par /build.
2. **Le contrôle « culture au moins égale à la présence seule » du plan a été remplacé par le constructeur.** Le plan le range dans les contrôles (« sinon écart expliqué »), pas dans les conditions d'arrêt ; l'écart de Bordeaux est réel et conforme à R66 (je retrouve 10,8 min → 11 min → 75 % de 5 points → 98,75 → 99, et deux conservatoires dans la commune dans la base des équipements). La décision est écrite dans le rapport : elle revient à Vincent à la démo.
3. **Îles sans route vers le continent** : à L'Île-d'Yeu, 12 des 18 sortes n'ont aucun temps et comptent 0 (R66 appliquée telle quelle) : culture 70, soins 45. À regarder dans le tableau de crédibilité de la tâche 0d.
4. Détail : le rapport dit « Fin 22:18 », son commit est de 22:15:34.
5. Je n'ai pas relancé `python3 -I scripts/data/vie_locale.py` : il réécrit le fichier servi, que je ne dois pas modifier. Le recalcul indépendant des 34 746 communes en tient lieu pour les valeurs ; la durée « 1 min 15 s » n'est attestée que par la sortie du constructeur (22:12:53 → 22:14:08).
6. Le test hors critère « H217 … » a été ajouté après la capture « rouge avant le code » (17 tests à ce moment, 18 ensuite) : il n'a pas été vu rouge. Sans effet sur les critères.
