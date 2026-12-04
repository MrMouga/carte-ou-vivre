# Vérification de la tâche 2 — Le fichier chargé par la page, et servi aux tests
Assemblée par l'orchestrateur le 2026-12-04 à 22:30 · rapport vérifié : `taches/T2.md` · commits `c6854de..231520a` (depuis `5472dbd`)

## Pourquoi ce rapport n'est pas celui d'un seul vérificateur
Deux vérificateurs neufs ont travaillé sur cette tâche et **tous deux ont été coupés avant d'écrire leur rapport** : le premier le 2026-12-01 vers 23:40 (limite d'usage de 5 heures), le second le 2026-12-02 vers 00:25 (réseau perdu). Leurs sorties de commandes, elles, sont entières et datées. Ce rapport les rassemble, dit qui a fait quoi, et ajoute les contrôles que l'orchestrateur a refaits lui-même le 2026-12-04. Aucun des deux vérificateurs n'a écrit de verdict : **le verdict ci-dessous est celui de l'orchestrateur, sur leurs preuves.**

## Verdict
**Confirmé.** Rien de ce que dit le rapport du constructeur n'est contredit. Un point a demandé une preuve de plus : la première suite entière du premier vérificateur a eu 2 tests rouges ; ils sont attribués à la charge de la machine (voir « Les deux rouges »).

## Les suites entières (code de `231520a`, inchangé depuis : `git diff --quiet 231520a..HEAD -- src tests public scripts package.json package-lock.json playwright.config.ts vite.config.ts`)
| Qui | Quand | Résultat | Charge sur 5 min | Sortie |
|---|---|---|---|---|
| Constructeur | 2026-12-01, vers 22:30 | 527 tests unitaires, jetons verts, Playwright « 530 passed (17.5m) », 53 sautés, 0 rouge | — | `captures/T2-npm-test.txt` |
| Vérificateur 1, 1er passage | 2026-12-01, 22:53 à 23:11 | 527 unitaires ; Playwright « **2 failed** », « 1 did not run », « 527 passed (18.1m) », 53 sautés | 11,5 ; un autre agent tournait en même temps | `captures/T2-verif-npm-test.txt` |
| Vérificateur 1, 2e passage | 2026-12-01, 23:19 à 23:39 | 527 unitaires ; « 530 passed (19.7m) », 53 sautés, 0 rouge, code de sortie 0 | 8,8 au lancement | `captures/T2-verif-npm-test-1b.txt`, charge toutes les 30 s : `captures/T2-verif-charge-1b.txt` |
| Vérificateur 2 | 2026-12-02, 00:07 à 00:22 | 527 unitaires ; jetons verts (50 fichiers) ; « 530 passed (14.0m) », 53 sautés, 0 rouge, code de sortie 0 | 10,0 au lancement, 6,9 à la fin | `captures/T2-verif-npm-test-2.txt`, `captures/T2-verif-charge-2.txt` |
| Orchestrateur | 2026-12-04, 22:27 | `npm run test:unit` : 29 fichiers, 527 verts ; `npm run typecheck` : code 0 | — | (relancé à la main) |

Types et construction relancés par le vérificateur 1 : `captures/T2-verif-typecheck.txt` (code 0), `captures/T2-verif-build.txt` (code 0, `dist/version.txt` = `231520a…`).

## Les deux rouges du premier passage
- `tests/e2e/safari.spec.ts:6` [mobile] et `tests/e2e/services.spec.ts:49` [mobile] (AC-6 de services, critère protégé) : tous deux arrêtés au même endroit, `tests/e2e/lib/carte.ts:185`, la carte pas encore prête au bout de 5 s. `tests/e2e/chrome.spec.ts:13` n'a pas été lancé (il dépend des autres).
- Relancés seuls, trois fois chacun, par le vérificateur 1 : verts (`captures/T2-verif-relances-seules.txt`), ainsi que `chrome.spec.ts:13`.
- Trois autres suites entières sur le même code sont vertes (constructeur, vérificateur 1 au 2e passage, vérificateur 2).
- La tâche ne peut pas retarder la carte quand l'adresse n'a pas `vie` : le fichier n'est demandé qu'**une fois la carte prête** (vu dans le navigateur : demandé 135 à 144 ms après `communes.json`, la carte étant prête, `captures/T2-verif-navigateur.txt`), et les deux tests rouges ouvrent des adresses sans `vie`.
- Cause retenue : la machine. Pendant ce passage, un relecteur du tableau de crédibilité tournait en même temps et la charge était à 11,5. **Leçon pour la suite : aucun agent en parallèle d'une suite Playwright, même en lecture seule.**

## Ce que les vérificateurs ont refait, et ce que ça donne
| Contrôle | Qui | Résultat | Preuve |
|---|---|---|---|
| Commits annoncés présents ; dépôt propre hors journal | V1 | passe | `captures/T2-verif-contre-epreuve.txt` § 1 |
| `carte.ts` : ajout seulement | V1, orchestrateur | 8 lignes ajoutées, 0 retirée ou changée | même fichier § 9 (1) ; `git diff --numstat` : `8 0` |
| Tests existants modifiés | V1, orchestrateur | aucun (seul `carte.ts`, en ajout ; `vie-locale.spec.ts` est nouveau, 246 lignes) ; aucun `.skip`, `.only`, `.fixme` | § 6 |
| Intouchables (données servies, scripts, spec, `acceptance.json`) | V1, orchestrateur | inchangés | § 7 |
| Le fichier de fixture servi à tous les jeux : valeurs pour les seules communes qui portent `vie_locale`, `null` ailleurs, `age_france` 420, âge en dixièmes entiers | V1, V2 | passe : Portmer 90 / 12 / 85 / 83 / 67 / 434, Rhinval soins `null`, 10 vérifications sur 10 | `captures/T2-verif-ecrire-vie-locale-2.txt` ; § 9 (2) |
| R71 dans un vrai navigateur, sur la version construite (port 4319), aux deux largeurs | V1 | **99 lignes « ok », aucun échec** : une seule demande du fichier, la carte étant prête, sans attendre `services.json` ; en erreur, « Vie locale indisponible. » (`role="alert"`) puis « Réessayer » puis « Mairie élue en 2026 », une seule alerte, la mairie et « Services » marchent ; « Réessayer » redemande ce fichier seul, le focus déjà sur le titre « Vie locale » au moment de la relance ; avec `vie=commerces:75`, ni carte ni liste avant le fichier, puis la liste déjà filtrée ; 15 s à l'horloge simulée (0,0 s réelle) | `captures/T2-verif-navigateur.txt` (script recopié à la fin) |
| Les tests « R71 … » lancés seuls | V1 | « 10 passed » (5 tests × 2 largeurs) | `captures/T2-verif-r71-seuls.txt` |
| Sur les vraies données, `/?loyer=1200&vie=commerces:75` | V1, V2 | **4 426 communes** au lieu de 34 674, recompté à part depuis `communes.json` et `vie-locale.json` (jointure par code INSEE, en décimal exact et en flottants) ; égal au rapport et à la page | `captures/T2-verif-recompte-2.txt` |
| Annonces : aucune zone `role="status"` ni `aria-live` ajoutée ; aucune phrase de chargement de la vie locale | V1, orchestrateur | passe (`git diff 5472dbd..HEAD -- src` n'ajoute ni l'un ni l'autre) | § 9 (4) |
| « Services » inchangé : « Temps des services indisponibles. » reste le texte par défaut du composant d'erreur | V1, orchestrateur | passe (`src/ui/FicheServices.tsx` l. 21) | § 9 (5) |
| `App.tsx` : les valeurs passées à `evaluer` en 7e paramètre (`vieFiltre`), état et « Réessayer » propres à la vie locale | V1, orchestrateur | passe (`src/App.tsx` l. 307) | § 9 (6) |
| Captures de la catégorie en erreur | orchestrateur | ouvertes aux deux largeurs (`captures/T2-categorie-erreur-390x844-detail.png`, `-1440x900-detail.png`) : titre « Vie locale », « Vie locale indisponible. », « Réessayer », puis « Mairie élue en 2026 » et ses six cases | — |
| `captures/T2-preuve.mjs` commité | orchestrateur | script de preuve seulement : importe `node:fs`, Playwright et Vite, s'adresse à `localhost` ; ni le site ni les tests ne l'importent | — |

## Remarques
1. **Le test « avec `vie` dans l'adresse » ne compte pas « une seule demande » à l'ouverture** : le serveur de test charge la page deux fois (mode strict de React). Le compte exact (1) est prouvé sur la version construite par le vérificateur 1. Leçon écrite par le constructeur : `docs/solutions/2026-12-01-mode-strict-de-react-double-les-demandes-a-l-ouverture-dans-les-tests.md`.
2. **Place de l'erreur** : sous le titre de la catégorie, au-dessus de « Mairie élue en 2026 », même forme que l'erreur de « Services ». Décidé par le constructeur ; à juger par Vincent sur les captures.
3. **État intermédiaire à ne pas mettre en ligne avant la tâche 4** : un lien avec `vie=commerces:75` filtre maintenant vraiment la liste (4 426 communes) sans qu'aucune pastille le montre ; « Vie locale » repliée dit « 1 choix ».
4. Toujours ouvert pour la tâche 3 : la clé des raisons dans `src/ui/Fiche.tsx` (deux raisons de vie locale auraient la même clé).

## Ce que cette vérification ne couvre pas
- L'état « prêt » n'a encore aucun signe à l'écran (les six lignes arrivent en tâche 3).
- Le second vérificateur n'a pas eu le temps de refaire le passage dans le navigateur sur la version construite : seul le premier l'a fait (son script et sa sortie sont gardés).
- Les 15 s de délai ne sont prouvées qu'à l'horloge simulée.
