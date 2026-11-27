# Tâche 0a — Les sources figées et l'extrait des temps de culture et de soins
Statut : faite · Début 21:09 · Fin 21:26 · Commits : un seul commit « feat(vie-locale): tâche 0a — … » après `89aa192` (son numéro : `git log -1`)

## À lire d'abord (un écart au texte du plan, jugé sans arrêt)
Dans le classeur des généralistes, les titres « APL aux médecins généralistes de 62 ans ou moins » et « … de 60 ans ou moins » finissent **eux aussi par une espace**, comme celui des 65 ans ; le plan ne le dit que pour les 65 ans. Les 8 colonnes sont là, une fois chacune. Je ne l'ai pas compté comme la condition d'arrêt « un titre absent ou en double » (voir Décisions) : à l'orchestrateur de dire si c'en est une.

## Ce que l'utilisateur peut faire maintenant
Rien de nouveau à l'écran : c'est une tâche de données. Ce qui existe maintenant :
- les six fichiers sources de la vie locale sont **figés** : une commande (`python3 -I scripts/data/sources.py --vie-locale`) contrôle leur taille et leur empreinte, relit la licence de la Drees, et s'arrête si quelque chose a changé ;
- `data-raw/vie-locale-carreaux.csv.gz` contient les temps en voiture vers les **18 sortes** de culture et de soins, pour chaque carreau habité de métropole ;
- bonne nouvelle pour la suite : **les 18 sortes ont un temps chez l'Insee**. Aucune ne sera comptée « par présence dans la commune » : les notes de culture et de soins seront entièrement en temps de voiture.

## Critères
| AC | Test (fichier · nom) | Résultat |
|---|---|---|
| aucun (tâche de données, plan : « aucun critère ») | contrôles de `sources.py --vie-locale` | 16 « ok », 0 échec, code 0 (21:13:45) |
| | contrôles de `scripts/data/vie-locale-extrait.sql` | 13 régions, 0 « plus d'une population », 0 « plus d'une ligne par sorte », 0 « dans deux régions », code 0 (21:17:32) |
| | comparaison avec l'extrait des services | 2 342 797 lignes, 0 clé différente, 0 population différente (21:17:53) |
| | en-têtes des quatre classeurs | 51 « ok », 0 échec au second passage (21:14:50) ; 2 échecs au premier (titres 62 et 60 ans, espace finale) |

## Preuves
- `docs/plans/2026-11-27-vie-locale/mesure-tache-0.md` — toute la mesure : sources, en-têtes tels que lus, extraction région par région, comparaison, tableau des 18 sortes, ce que la mesure ne couvre pas (2026-11-27 21:10-21:22).
- `docs/plans/2026-11-27-vie-locale/captures/T0a-sources-vie-locale.txt` — sortie entière de `sources.py --vie-locale` sur le vrai `data-raw/` : six « déjà là », licence « Licence Ouverte v2.0 (Etalab) », six tailles et sha256 égaux à ceux du plan, sept `.info.json` écrits (21:13:45). Les `.info.json` ont été relus après écriture.
- `docs/plans/2026-11-27-vie-locale/captures/T0a-essai-telechargement.txt` — la même fonction lancée dans un dossier vide à part : elle télécharge les six fichiers depuis ses adresses écrites en dur et retrouve **les six mêmes empreintes** (21:18:03-21:18:37). Le vrai `data-raw/` n'est pas touché par cet essai.
- `docs/plans/2026-11-27-vie-locale/captures/T0a-entetes-apl.txt` (script : `T0a-entetes-apl.py`) — l'en-tête de la feuille « APL 2024 » des quatre classeurs : ligne 9, unités ligne 10, données lignes 11 à 34 900, 34 890 lignes chacun (21:14:50).
- `docs/plans/2026-11-27-vie-locale/captures/T0a-extraction.txt` — sortie entière de DuckDB, 21:12:24 → 21:17:32 (5 min 08 s) : place libre avant chaque région (25,1 à 22,1 Gio), contrôles, relecture, lignes avec un temps pour chaque sorte.
- `docs/plans/2026-11-27-vie-locale/captures/T0a-comparer-extraits.txt` (script : `T0a-comparer-extraits.py`) — « même nombre de lignes, même clé et même population, ligne pour ligne » (21:17:53).
- `shasum -a 256 data-raw/services-carreaux.csv.gz` : `5a901bf31caf19035cc0817fd7c244a75f36aab2bef461032a9c9cc4a3605923` à 21:10 et à 21:17 (inchangé). `scripts/data/services-extrait.sql`, `scripts/data/services.py`, `public/data/services.json` : sha256 identiques avant et après, absents de `git status`.
- `python3 -I scripts/data/sources.py --services` à 21:10:38 : 46 « ok », 0 échec (les 13 fichiers régionaux inchangés).
- Extrait : `data-raw/vie-locale-carreaux.csv.gz`, 95 360 637 octets, sha256 `7b99c61a9c85d27657117d25857f9d522493c87a3b9a0ed5a9bc58d356c4d10c`.
- **Ce que la preuve ne couvre pas** : la justesse des temps et des notes (tâches 0c, 0d) ; le contenu de `BPE25.zip` et du fichier du recensement (seules taille et empreinte, lecture en 0b) ; qu'un second lancement de l'extraction redonne le même fichier à l'octet près (non essayé) ; la licence de l'Insee n'a pas été relue par moi (pas d'API : le texte « lues le 2026-11-27 » vient de H218 et H219 de la spec).

## Conditions d'arrêt du plan, vérifiées
| Condition | Mesuré | Atteinte ? |
|---|---|---|
| une empreinte différente | six sha256 et six tailles égaux | non |
| une autre licence | « Licence Ouverte v2.0 (Etalab) » | non |
| une somme des 13 fichiers régionaux changée | 13 SHA-1, tailles et dates égaux | non |
| moins de 6 Gio libres | 22,1 Gio au plus bas | non |
| nombre de lignes, clé ou population différents de l'extrait des services | 2 342 797 lignes, 0 différence | non |
| un titre de colonne de la sortie 2 absent ou en double | 8 et 5 colonnes, aucun double ; deux titres ont une espace finale que le plan n'écrit pas | **jugé non** (Décisions) |
| sortes sans temps : plus de 30 points de culture ou plus de 15 des 50 de soins | aucune sorte sans temps : 0 et 0 | non |

DuckDB 2.0.0 : présent dans le dossier temporaire du plan, rien retéléchargé, rien installé.

## Suite de tests
- `npm run test:unit` (21:18:43) : « Test Files  27 passed (27) » · « Tests  462 passed (462) ».
- `npm run typecheck` : `tsc --noEmit -p .`, code de sortie 0, aucune erreur.
- Playwright et construction : non lancés (le plan ne les demande pas pour les tâches de données ; aucun fichier de `src/`, de `tests/` ni de `public/` n'est touché).

## Décisions prises à la place de Vincent
- Décision : **les deux titres à espace finale ne déclenchent pas l'arrêt « titre absent ou en double »** — pourquoi : les 8 colonnes existent une fois chacune ; l'écart est une espace en fin de titre sur deux colonnes (62 et 60 ans) que le calcul ne lit pas ; la colonne retenue par D7 (65 ans ou moins) a exactement le titre du plan — coût si c'est faux : nul sur les données ; si l'orchestrateur le lit comme un arrêt, rien n'est à refaire, seule la phrase du plan est à corriger avant la tâche 0c.
- Décision : **l'empreinte de `v_mvt_commune_2025.csv` est notée dans `data-raw/v_mvt_commune_2025.csv.info.json` et aussi contrôlée** par `--vie-locale` (valeur retenue écrite dans `sources.py` et `CLAUDE.md`), alors que le plan dit seulement « note » — pourquoi : « figés comme les autres sources » ; la tâche 0c s'en sert pour le recalage de D11 — coût si c'est faux : si l'Insee republie ce fichier et qu'on le retélécharge, `--vie-locale` s'arrête jusqu'à ce qu'on écrive la nouvelle empreinte (une ligne).
- Décision : la **taille** de chaque fichier est contrôlée avec son sha256 — coût si c'est faux : nul (même sens).
- Décision : la date de téléchargement des `.info.json` est celle de l'en-tête `date` du `.headers`, **écrite en heure de Paris** (comme les autres `.info.json` du projet) ; mêmes noms de clés que les autres (`url`, `telecharge_le`, `last_modified`, `octets`, `sha256`, `licence`), plus `licence_lue_le`, `jeu`, `jeu_modifie_le` pour la Drees — coût si c'est faux : la tâche 0c lit d'autres noms de clés (à aligner en une ligne).
- Décision : **essai réel du téléchargement** dans un dossier vide du dossier temporaire de la session (232 Mo relus chez l'Insee et la Drees, 34 s), non demandé par le plan — pourquoi : sans lui, la branche « télécharge ceux qui manquent » et les six adresses écrites en dur n'auraient jamais tourné — coût si c'est faux : 232 Mo de copies restent dans `/private/tmp/claude-501/-Users-mouga-git-repository-carte-ou-vivre/81b8d630-90ee-4460-a7f4-8a3ed6e88a05/scratchpad/raw-essai/` (je n'ai rien supprimé ; le système vide ce dossier).
- Décision : l'extraction affiche aussi, pour chaque sorte, le **nombre de communes** avec un temps (le plan ne demande que les lignes) — coût si c'est faux : une colonne d'affichage en trop.
- Décision : dans `CLAUDE.md`, la puce « Vie locale » est après « Mer en minutes », et les trois mentions de H225 sont dans la puce des mentions avec « à poser dans `Mentions.tsx` en tâche 4 de vie-locale » — coût si c'est faux : un déplacement de texte.

## Fichiers touchés hors de la liste de la tâche
- `docs/plans/2026-11-27-vie-locale/captures/` : `T0a-entetes-apl.py`, `T0a-comparer-extraits.py` (scripts de mesure) et les sorties `T0a-sources-vie-locale.txt`, `T0a-essai-telechargement.txt`, `T0a-entetes-apl.txt`, `T0a-extraction.txt`, `T0a-comparer-extraits.txt` — les preuves citées par la mesure, comme en tâche 0 de services-revision.
- `docs/solutions/2026-11-27-titres-de-colonne-notes-avec-leurs-espaces.md` et `docs/solutions/README.md` (index régénéré par le crochet) — la leçon.
- `docs/plans/2026-11-27-vie-locale/taches/T0a.md` — ce rapport.
- Non versionnés (`data-raw/`) : `vie-locale-carreaux.csv.gz` (l'extrait), `vie-locale-extrait.libre` (place libre lue par l'extraction), sept `.info.json` (les six sources et `v_mvt_commune_2025.csv`), et `services-sources.info.json` réécrit par `--services` (date de lecture seule changée).
- Non touchés : `acceptance.json`, `progress.md`, `plan.md`, `docs/journal.md` (déjà modifié avant moi, laissé tel quel, hors du commit), `scripts/data/services-extrait.sql`, `scripts/data/services.py`, `public/data/services.json`, `data-raw/services-carreaux.csv.gz`.

## Tests existants modifiés
- aucun

## Pour la tâche 0c (ce que la mesure apprend)
- Repérer la colonne « APL aux médecins généralistes de 65 ans ou moins » par son titre **avec l'espace finale**, ou après avoir retiré les espaces des bords de tous les titres (et vérifier alors qu'aucun ne devient double).
- Les fichiers de la Drees contiennent l'outre-mer (codes 97x, jusqu'à `97424`) : à écarter par le code.
- « Population totale 2022 » est parfois un flottant long (`5214.9999999999918`) : à lire en `Decimal` comme les APL.
- Aucune sorte « sans temps » : D6 ne s'applique à aucune des 18. Il reste, par sorte, 17 à 733 lignes sans temps (0,03 % au plus ; 1 à 8 codes de commune sans temps pour la sorte), à traiter par la règle « une sorte sans temps pour cette commune compte 0 ».
- L'extrait a les mêmes lignes dans le même ordre que `services-carreaux.csv.gz` : la lecture de `services.py` (parts par IRIS additionnées, populations non entières) s'y applique telle quelle.

## Leçons écrites
- `docs/solutions/2026-11-27-titres-de-colonne-notes-avec-leurs-espaces.md` — un titre de colonne qui sert de repère s'écrit en entier, copié d'une sortie de script (`repr`), jamais abrégé ; la lecture compare après avoir retiré les espaces des bords. (Leçon propre au projet : non copiée dans `~/.claude/studio/solutions/`.)
