# Tâche 0b — Commerces, restaurants, services et âge de chaque commune
Statut : faite · Début 21:25 · Fin 21:39 · Commits : un seul commit « feat(vie-locale): tâche 0b — … » après `095c51f` (son numéro : `git log -1`)

## À lire d'abord (un écart à mesures.md, mesuré, jugé sans arrêt)
Tous les comptes que le plan demande de contrôler sont **identiques**, et les sept communes d'AC-20 ont leurs valeurs. Mais un tableau de mesures.md que le plan ne contrôle pas, « Communes avec au moins un » (par sorte de commerce), ne se retrouve pas : boulangerie 12 572 ici contre 12 614, boucherie 6 835 contre 6 877, etc. Mesuré : ce tableau comptait les 45 arrondissements de Paris, Lyon et Marseille un par un ; la règle (R65) les réunit en 3 villes, d'où 33 à 42 communes de moins par sorte. Les huit nombres de mesures.md se retrouvent à l'unité près en comptant les arrondissements à part (`captures/T0b-sortes-arrondissements.txt`). Je ne l'ai pas compté comme la condition d'arrêt « un compte différent » (voir Décisions) : à l'orchestrateur de dire si c'en est une. Je n'ai pas touché mesures.md (fichier de la spec).

## Ce que l'utilisateur peut faire maintenant
Rien de nouveau à l'écran : c'est une tâche de données, la page ne lit pas encore ce fichier. Ce qui existe maintenant :
- `public/data/vie-locale.json` : pour chacune des 34 746 communes de la carte, sa note de commerces, son nombre de restaurants traditionnels, sa note de services de proximité et son âge moyen ; la culture et les soins sont encore vides (tâche 0c) ; l'âge moyen des Français y est écrit (42,0 ans).
- Une commande refait ce fichier en 30 secondes et s'arrête si un chiffre ne correspond plus à ceux de la spec : `python3 -I scripts/data/vie_locale.py`.
- Une table vide, `scripts/data/vie-locale-retraits.csv`, où une ligne (commune, réglage, preuve) suffira à rendre « pas de chiffre » une valeur que Vincent jugera fausse.
- Exemples lus dans le fichier : Auch 100 en commerces, 42 restaurants, 100 en services, 45,3 ans ; Saint-Véran 30, 9, 20, 51,1 ans ; Bordeaux 100, 953, 100, 37,8 ans.

## Critères
| AC | Test (fichier · nom) | Résultat |
|---|---|---|
| AC-11 | `scripts/data/vie_locale.test.ts` · « AC-11 : X commerces 90, restaurants 2, services 85 ; Y 60, 2, 40 ; W 60, 1, 0 par ses deux arrondissements ; S 0, 0, 0 ; 97101 ignorée ; V sans chiffre (population 0) » | vert (rouge avant le code : script et module absents ; rouge aussi quand on compte tous les restaurants : 4 au lieu de 2) |
| AC-14 | `scripts/data/vie_locale.test.ts` · « AC-14 : X 40,3 (lignes AGE _T et SEX F hors compte, Y_GE100 compté 100) ; Y 42,5 ; W 40,0 par sa ligne COM, pas par son arrondissement ; sans ligne COM ou population 0 : pas de chiffre » | vert (rouge quand on tronque au lieu d'arrondir : 402 au lieu de 403) |
| H228 | `scripts/data/vie_locale.test.ts` · « H228 : une ligne de retrait rend « pas de chiffre » la valeur visée et laisse les autres ; un retrait sans preuve, de réglage ou de commune inconnus arrête tout » | vert |
| aller-retour (plan, sortie 4) | `src/domain/vieLocale.test.ts` · « aller-retour sur la fixture « 6 communes » : six valeurs par commune, l'âge écrit en dixièmes entiers (43,4 → 434, 37,9 → 379), 42,0 pour la France → 420 » | vert |
| AC-20 (quatre colonnes seulement ; le critère entier est en tâche 0c) | contrôles de `vie_locale.py` (`AC20`, arrêt sinon) sur les vrais fichiers ; et `scripts/data/vie_locale.test.ts` · « le fichier servi, lu par lireVieLocale, a une ligne par commune de la carte ; Auch 100, 42, 100, 45,3 ans ; Saint-Véran 30, 9, 20, 51,1 ans ; les 6 villages sans habitant sans chiffre ; Français 42,0 ans » | 7 communes exactes ; test vert |

Tests de plus, hors critère, dans les mêmes fichiers : « R65 : une commune d'outre-mer, même connue du calcul, ne reçoit rien de ses lignes » ; « R65 : un équipement de métropole dans une commune inconnue du calcul arrête le script en la nommant » ; « R67 : population 0 → pas de chiffre même avec des lignes d'âge ; moitié vers le haut (40,05 → 40,1) » ; « H218 : l'âge moyen de l'ensemble (age_france) est le même calcul sur toutes les communes habitées réunies » ; « le fichier écrit a les clés du fichier servi, dans leur ordre ; … » ; et dans `src/domain/vieLocale.test.ts` : variante « cas sûrs », écriture, erreurs de lecture.

## Preuves
- `docs/plans/2026-11-27-vie-locale/captures/T0b-sortie-vie-locale.txt` — sortie entière de `python3 -I scripts/data/vie_locale.py` sur les vrais fichiers : **36 contrôles « ok », 0 échec, code de sortie 0** ; empreintes des deux zip, 2 921 770 équipements, les comptes de commerces, de services, de restaurants et d'âge, `age_france` 420, les sept communes d'AC-20 (2026-11-27 21:34:14 → 21:34:43, relancé après la dernière modification du script ; même empreinte du fichier écrit qu'au premier lancement de 21:31).
- `docs/plans/2026-11-27-vie-locale/captures/T0b-relire-fichier-servi.txt` (script : `T0b-relire-fichier-servi.mjs`) — le fichier servi relu par `lireVieLocale`, la fonction que la page utilisera : 34 746 communes, toutes celles de la carte ; Auch `commerces 100, restaurants 42, services 100, age 453` ; Saint-Véran `30, 9, 20, 511` ; les cinq autres communes du plan ; un village sans habitant à six `null` (21:34:48).
- `docs/plans/2026-11-27-vie-locale/captures/T0b-sortes-arrondissements.txt` (script : `T0b-sortes-arrondissements.py`) — l'écart par sorte avec mesures.md, mesuré des deux façons : « les comptes par sorte de mesures.md sont ceux des arrondissements comptés un par un » (21:33).
- `docs/plans/2026-11-27-vie-locale/captures/T0b-entetes.txt` (script : `T0b-entetes.py`) — noms, tailles, en-têtes et premières lignes des deux fichiers de l'Insee, lus depuis leur zip (21:35).
- `docs/plans/2026-11-27-vie-locale/mesure-tache-0.md`, section « Tâche 0b » — tous les contrôles en tableaux, l'écart expliqué, le poids provisoire, ce que la mesure ne couvre pas.
- Poids provisoire de `public/data/vie-locale.json` (21:33) : 1 011 044 octets bruts ; 177 516 en `gzip -9` ; **134 591 en `/opt/homebrew/bin/brotli -q 3`** ; sha256 `f62b381604d927b8b62b4b9c001c17680baa4acd4d43f34b4bba6f7730a87d56`.
- Fichiers qui ne devaient pas changer (21:35) : `git diff --quiet public/data/services.json scripts/data/services.py scripts/data/services-extrait.sql` → code 0 ; `data-raw/services-carreaux.csv.gz` : `5a901bf3…5923`.
- **Ce que la preuve ne couvre pas** : la justesse des équipements eux-mêmes (un commerce fermé, un commerce de hameau compté dans une commune étendue : tableau de la tâche 0d, jugé par Vincent) ; la culture et les soins, et le poids du fichier complet (tâche 0c) ; rien n'a été regardé dans un navigateur (la page ne lit le fichier qu'en tâche 2) ; Playwright et la construction n'ont pas été lancés (le plan ne les demande pas pour une tâche de données).

## Conditions d'arrêt du plan, vérifiées
| Condition | Mesuré | Atteinte ? |
|---|---|---|
| un compte différent (commerces) | 18 526 à 0, 6 `null`, 14 419 / 7 041 / 4 490 | non, identique |
| un compte différent (services) | 14 882 à 0, 6 `null`, 11 895 / 4 687 / 3 107 | non, identique |
| un compte différent (restaurants) | 14 066 / 5 062 / 1 598 | non, identique |
| un compte différent (âge, dixièmes servis, strictement sous) | 1 946 / 10 613 / 29 922 ; `age_france` 420 | non, identique |
| une valeur d'AC-20 différente (7 communes, 4 colonnes) | les 28 valeurs exactes | non |
| les 6 villages sans habitant | six `null` chacun | non |
| (hors liste du plan) tableau par sorte de mesures.md | 33 à 42 communes de moins par sorte, expliqué par les arrondissements | **jugé non** (Décisions) |

## Suite de tests
- `npm run test:unit` (21:34:49) : « Test Files  29 passed (29) » · « Tests  475 passed (475) » (462 au départ, 13 nouveaux, aucun retiré).
- `npm run typecheck` : `tsc --noEmit -p .`, code de sortie 0, aucune erreur.
- Essai des tests contre deux fautes volontaires (remises ensuite, script relancé après) : arrondi remplacé par une troncature, et tous les restaurants comptés → « Tests  5 failed | 4 passed (9) », dont AC-11 (4 restaurants au lieu de 2) et AC-14 (402 au lieu de 403).
- Playwright et construction : non lancés (tâche de données, plan).

## Décisions prises à la place de Vincent
- Décision : **l'écart du tableau par sorte de mesures.md n'arrête pas la tâche** — pourquoi : les comptes que le plan liste sont identiques ; l'écart est mesuré (les huit nombres de mesures.md retrouvés à l'unité en comptant les arrondissements un par un) et ne touche aucune note ni aucun critère — coût si c'est faux : rien à refaire dans le code ; une phrase à ajouter dans mesures.md par qui a le droit d'y écrire.
- Décision : **une option de test de plus, `--communes <fichier.json>`** (populations et table des arrondissements des communes du calcul), en plus des trois du plan — pourquoi : le calcul a besoin des populations (« population 0 → pas de chiffre ») et de la table des arrondissements « passée en paramètre » ; elles sont dans la fixture, pas dans les lignes des extraits — coût si c'est faux : la tâche 0c passe cette option à ses modes `--extrait-temps` et `--extrait-apl` (une ligne dans son test).
- Décision : **les modes de test écrivent le format du fichier servi** (`codes`, six colonnes, `age_france`) ; une colonne dont l'extrait n'est pas donné reste à `null` — pourquoi : « par le même chemin que le vrai calcul » ; le test relit la sortie avec `lireVieLocale` — coût si c'est faux : les tests d'AC-12 et d'AC-13 de la tâche 0c lisent ce format (prévu ainsi).
- Décision : **`lireVieLocale` refuse un fichier sans `age_france` entier, et toute valeur qui n'est ni un entier positif ni `null`** (par exemple un âge 43,4 au lieu de 434) — pourquoi : la fiche affichera toujours « (France : 42,0) » ; un fichier au mauvais format doit donner l'état d'erreur, pas un chiffre faux — coût si c'est faux : une fixture écrite à la main sans `age_france` met la page en erreur (les tests passent par `ecrireVieLocale`, qui l'écrit toujours, 42 par défaut).
- Décision : **forme de `ecrireVieLocale`** : `ecrireVieLocale(lignes: { code, valeurs? }[], ageFrance = 42)` ; `valeurs` = les six valeurs de la fixture, âge en années ; une ligne sans `valeurs` n'a aucun chiffre ; l'âge est arrondi en dixièmes (`Math.round`) ; une note non entière est refusée. `lireVieLocale` rend `{ valeurs: Map<code, { commerces, restaurants, services, culture, soins, age }>, ageFrance }`. Noms : `CLES_VIE`, `CleVie`, `ValeursVie`, `VieLocaleJson` — coût si c'est faux : un renommage en tâche 1 ou 2.
- Décision : **l'âge moyen des Français est calculé avant les retraits** (retirer l'âge d'une commune ne le change pas) — coût si c'est faux : nul aujourd'hui (table vide) ; au pire un dixième d'année.
- Décision : **cinq contrôles avec arrêt de plus que le plan** : 2 921 770 équipements, tous de l'année 2025 (H219) ; aucun équipement de métropole hors d'une commune de la carte ; une seule mesure dans `RP_MEASURE` (colonne non filtrée, comme le plan le demande) ; pour chaque commune, la somme des populations par âge égale sa ligne « tous âges » (plus grand écart : 0,00029 habitant) ; toute commune habitée de la carte a ses lignes au recensement — pourquoi : ils disent tout de suite si un filtre lit une ligne en double ou en oublie — coût si c'est faux : un arrêt de plus, voulu ; aucun ne se déclenche.
- Décision : **les comptes contrôlés portent sur les valeurs servies, après retraits** (texte du plan) — conséquence à connaître : quand Vincent retirera une valeur après la démo, le compte concerné bougera d'une unité et le script s'arrêtera jusqu'à ce que le nombre attendu soit mis à jour dans `ATTENDU` (comme le supermarché de Tende dans `services.py`) — coût si c'est faux : une ligne à changer à chaque retrait.
- Décision : **un test sur le vrai fichier dès maintenant**, sans le nommer AC-20 (le critère entier, avec les soins, est en tâche 0c) ; il ne dit rien de la culture ni des soins, pour que la tâche 0c n'ait pas à le modifier — coût si c'est faux : un test en double avec celui d'AC-20.

## Fichiers touchés hors de la liste de la tâche
- `docs/plans/2026-11-27-vie-locale/captures/` : `T0b-entetes.py`, `T0b-sortes-arrondissements.py`, `T0b-relire-fichier-servi.mjs` (scripts de mesure et de preuve) et les sorties `T0b-entetes.txt`, `T0b-sortes-arrondissements.txt`, `T0b-relire-fichier-servi.txt`, `T0b-sortie-vie-locale.txt` — les preuves citées par la mesure, comme en tâche 0a.
- `docs/solutions/2026-11-27-compte-de-communes-dire-la-maille-arrondissements.md` et `docs/solutions/README.md` (index régénéré par le crochet) — la leçon.
- `docs/plans/2026-11-27-vie-locale/taches/T0b.md` — ce rapport.
- Non touchés : `acceptance.json`, `progress.md`, `plan.md`, la spec (dont mesures.md), `docs/journal.md` (déjà modifié avant moi, laissé hors du commit), `scripts/data/services.py`, `scripts/data/services-extrait.sql`, `public/data/services.json`, `CLAUDE.md`, `data-raw/` (lu seulement).

## Tests existants modifiés
- aucun

## Pour la tâche 0c (ce que la tâche apprend)
- `vie_locale.py` : `calculer(codes, populations, equipements, ages)` rend `({réglage: {code: valeur}}, age_france)` ; `culture` et `soins` y sont des colonnes à `None` à remplir ; `fichier()`, `retirer()`, `lire_retraits()`, les contrôles sur le fichier relu et le mode de test (`--communes`) sont en place. Le contrôle « culture et soins : null partout (tâche 0c) » de `main()` est à remplacer par ceux de la tâche 0c.
- `lire_equipements` ne garde que les sortes de R65 (`SORTES_LUES`) : pour une sorte « sans temps » comptée par présence (aucune aujourd'hui, tâche 0a), il faudrait y ajouter son code.
- Lecture des deux zip : 29 s en tout (le plan prévoyait une à deux minutes par passage).
- Le fichier du recensement porte la colonne `RP_MEASURE` (une seule valeur, `POP`) et d'autres mailles que la commune ; sa géographie (01/01/2026) contient bien les 34 746 communes de la carte, aucun recalage n'a été nécessaire.
- Poids avant culture et soins : 134 591 octets en `brotli -q 3`.

## Leçons écrites
- `docs/solutions/2026-11-27-compte-de-communes-dire-la-maille-arrondissements.md` — un compte de communes écrit dans une mesure dit s'il compte les 45 arrondissements un par un ou réunis ; devant un écart de l'ordre de 42 sur un compte national, essayer d'abord les arrondissements. (Leçon propre au projet : non copiée dans `~/.claude/studio/solutions/`.)
