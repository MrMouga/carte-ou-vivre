# Simplification — vérification par un vérificateur neuf
2026-12-15 (13:55 → 14:20) · rapport vérifié : [simplification.md](simplification.md) · commits `d575e40..406f138` depuis `d5d5988` · code vérifié : `406f138`

**Verdict : confirmé.** Aucune affirmation du rapport n'est réfutée.
- **Les trois changements ne changent rien au comportement.** Je l'ai vérifié de trois façons :
  - j'ai lu chaque diff ;
  - le script relancé donne le même `vie-locale.json`, octet pour octet ;
  - j'ai comparé l'ancien et le nouveau code Python sur 200 012 âges et 3 000 classements tirés au hasard : aucun écart.
- **Ma suite entière est entièrement verte**, sans relance : 527 tests unitaires, contrôle des jetons, **572 tests Playwright passés, 55 sautés, 0 rouge** (14,4 min). C'est le même résultat que la dernière suite d'avant la simplification.
- **Le seul rouge de la suite du constructeur** (`vie-locale.spec.ts:831`, en bureau) est vert dans ma suite, aux deux largeurs. Le rapport l'explique par le test lui-même, et ce test lit bien la fiche sans attendre le fichier de la vie locale.
- Deux remarques mineures sont plus bas. Aucune ne touche le produit.

## Vérifications

### 1. Rapport et git
- **Sections présentes** : statut, « Ce que l'utilisateur peut faire maintenant », « Ce qui a été relu », « Changements », « Candidats écartés », « Code mort ou défauts signalés », « Preuves », « Suite de tests », « Décisions prises à la place de Vincent », « Critères », « Fichiers touchés hors de la liste », « Tests existants modifiés », « Leçons écrites », « Ce qui reste ».
- **Commits** (`git log --oneline d5d5988..HEAD`) : `d575e40`, `f3f7a47` et `e4f840c` (les trois refactor), puis `406f138` (le rapport et les captures du constructeur). Ils sont faits à 13:34:12, 13:35:17, 13:36:10 et 13:54:50, après `d5d5988` (13:29:51).
- **`git status --short`** : seul `docs/journal.md` est modifié, plus mes propres fichiers (ce rapport et `captures/simplification-verif-*.txt`).
- **Plage annoncée** : le rapport dit `89aa192..d5d5988`, le suivi `89aa192..ac021be`. C'est la même plage pour le code : `d5d5988` ne touche que `progress.md`.

### 2. Fichiers interdits : aucun touché
- `git diff --stat d5d5988..HEAD -- tests` : vide.
- `git diff --name-only d5d5988..HEAD | grep -E '\.(test|spec)\.ts$'` : rien (code 1).
- `git diff --quiet d5d5988..HEAD -- <chemin>` rend le code 0 pour chacun de ces chemins :
  - `docs/specs`, `tests`, `public/tuiles`, `public/data`, `public/data/services.json` ;
  - `scripts/data/sources.py`, `scripts/data/vie-locale-extrait.sql`, `scripts/data/services.py`, `scripts/data/services-extrait.sql` ;
  - `plan.md`, `progress.md`.
- Aucun `acceptance.json` dans la liste des fichiers changés.
- **Fichiers de code changés** : `scripts/data/vie_locale.py` (+10 −13) et `src/ui/FicheVieLocale.tsx` (+1 −4), rien d'autre (`git diff --stat --diff-filter=MDR d5d5988..HEAD -- tests src scripts`).
- La commande du rapport (`git diff --stat d5d5988..HEAD -- tests scripts/data/vie_locale.test.ts src`) ne liste bien que `src/ui/FicheVieLocale.tsx | 5 +----`.

### 3. Les changements, un par un

**Changement 1 — `d575e40`, `dixiemes` passe par `entier`.**
- **Avant** :
  - si la population vaut 0, la fonction rend `None` ;
  - sinon `exact = Fraction(somme) * 10 / Fraction(population)`, puis `(2·num + den) // (2·den)`.
- **Après** : `None if population == 0 else entier(<la même fraction>)`. `entier` écrit la même formule, et ne renvoie `None` que pour `None` (jamais le cas ici).
- **Cas limites** : ils donnent le même résultat des deux côtés.
  - population `Decimal(0)` : `None` ;
  - somme ou population négative : `Fraction` remet le signe au numérateur, des deux côtés ;
  - population `None` : la même erreur `TypeError`.
- `entier` est écrit plus bas dans le fichier. Ce n'est pas un problème : la fonction n'est appelée qu'à l'exécution.
- **Contre-épreuve** : j'ai extrait l'ancienne version (`git show d5d5988:…` vers le scratchpad) et comparé `dixiemes` d'avant et d'après sur 200 012 cas, dont des moitiés exactes, des négatifs et des `Decimal` : **0 écart**, ni de valeur ni de type (`captures/simplification-verif-equivalence.txt`).

**Changement 2 — `f3f7a47`, `rangs` regroupe les ex-aequo avec `itertools.groupby`.**
- **La liste parcourue ne change pas** : `classees` est la même liste triée par (valeur, code).
- **Les groupes sont les mêmes.** `groupby` réunit les éléments consécutifs dont la clé est égale (`==`) à celle du premier élément du groupe, comme la boucle `while` qui comparait `classees[j][0]` à `classees[i][0]`.
- **Le reste est identique** :
  - chaque commune du groupe reçoit `100 * cumul / total` avant que le groupe soit ajouté au cumul ;
  - la somme est faite dans le même ordre ;
  - une liste vide ne fait aucun tour de boucle (pas de division) ;
  - un total nul lève la même erreur des deux côtés.
- `itertools` fait partie de Python lui-même : ce n'est pas une dépendance à installer.
- **Contre-épreuve** : 3 000 tirages au hasard de `rangs` avec l'ancienne et la nouvelle version : **0 écart**. Les tirages couvrent des valeurs `Fraction` et `Decimal` égales, des APL vides, des populations 0, une ville à arrondissements et des communes recalées.
  - 1 587 tirages vont au bout, dont 1 339 avec des ex-aequo.
  - 1 243 s'arrêtent sur un `check` du script, et toujours sur le même message des deux côtés.
  - 170 lèvent la même `TypeError` des deux côtés. Elles viennent de mes entrées (un `Decimal` multiplié par une `Fraction`), pas du script.

**Changement 3 — `e4f840c`, `FicheVieLocale.tsx` remplace `{NBSP}:` par `&nbsp;:`.**
- **Les octets du fichier** sont `&nbsp;:`, en ASCII (lus avec `od -c`), dans un `span` `sr-only`.
- **Le paquet construit** (`npm run build` sur `406f138`, `dist/version.txt` = `406f138…`) contient `(0,$.jsx)(\`span\`,{className:\`sr-only\`,children:\`\xA0:\`})` dans le `dt` des six lignes.
  - C'est le même caractère U+00A0, désormais dans un seul nœud de texte : le texte lu ne change pas (`" :"`).
  - Pour comparer : le `li` de « Services en voiture » donne toujours `[\`\xA0\`,\`:\`]` (`captures/simplification-verif-build.txt`).
- **Rien d'autre ne bouge** dans le composant : la clé React `l.cle`, la `dl` et ses `div`/`dt`/`dd`, le `{' '}` entre `dt` et `dd`, le `h3` avec `tabIndex=-1`, l'alerte, le « Réessayer », le focus et la phrase des limites.
- La constante `NBSP` retirée n'avait plus d'autre usage : les types passent, avec `noUnusedLocals` actif.
- **Le choix du caractère reste sûr** : la leçon « Edit garde les échappements Unicode » ne s'applique pas, puisque `&nbsp;` est en ASCII. `Services.tsx` écrit déjà `{m}&nbsp;min` de la même façon.

**Choix voulus de la tranche : aucun n'est défait.**
- `vieLocale.ts` n'importe toujours rien : aucune ligne `import`, donc rien de `format.ts`.
- `filtresVie`, `evaluer` (7e paramètre facultatif), `Reglages.vie`, `Services.tsx` (seul `Temps` exporté), `App.tsx` (état, effet, compteur et « Réessayer » propres à la vie locale), les zones `role="status"` et `aria-live`, et l'alerte « Vie locale indisponible. » ne sont dans aucun diff de la plage.
- Ces points ne sont donc pas touchés.

### 4. Données
- **Relance** : `python3 -I scripts/data/vie_locale.py`, de 13:56:18 à 13:57:01, code 0, 42 s.
  - 78 contrôles « ok », 0 « ÉCHEC » ;
  - « écrit : public/data/vie-locale.json (872529 octets) » (fichier réécrit à 13:57:00).
- **Empreinte** : `shasum -a 256 public/data/vie-locale.json` = `b9c78f327f33b9b8f3286f05953713c8aa0813f326b1f18e32823b50af848924`, égale à l'attendu, avant comme après la relance.
- **Journal** : identique ligne pour ligne à celui du constructeur, `captures/simplification-vie-locale-py.txt` (`diff` vide, hors la ligne de durée que j'ai ajoutée).
- **`git status`** : propre (seul `docs/journal.md`).
- Sortie complète : `captures/simplification-verif-vie-locale-py.txt`.

### 5. Suites relancées
**Avant la suite entière** : le port 4173 était libre et la charge sur 5 minutes valait 5,90 (`{ 5.72 5.90 6.60 }`, 13:59:11).
- Pendant la suite, je n'ai rien écrit dans le dépôt : la sortie allait au scratchpad et n'a été copiée qu'après la fin.
- La charge sur 5 minutes, relevée toutes les 30 s, est restée entre 5,96 et 9,18.
- Je n'ai arrêté aucun processus : les serveurs des ports 5174 et 5175 tournent toujours.

| Commande | Mes lignes de résumé | Rapport | Avant la simplification | Sortie |
|---|---|---|---|---|
| `npm run test:unit` (13:58:42) | « Test Files  29 passed (29) » · « Tests  527 passed (527) », code 0 | 527 / 527, 29 fichiers : égal | 527 / 527 | `captures/simplification-verif-unit.txt` |
| `npm run typecheck` | `tsc --noEmit -p .` sans erreur, code 0 | égal | vert | `captures/simplification-verif-typecheck.txt` |
| `npm run build` | « ✓ built in 1.84s », code 0 | « ✓ built in 1.88s » | vert | `captures/simplification-verif-build.txt` |
| `npm test` (13:59:19 → 14:13:43) | Vitest « 29 passed (29) » · « 527 passed (527) » ; « check-tokens : 51 fichier(s), aucune valeur arbitraire » ; Playwright « 55 skipped » · « 572 passed (14.4m) » ; code 0 ; aucun ✘, aucun « flaky », aucun « did not run » | 570 passés, 1 rouge (l. 831 en bureau), 1 non lancé (`chrome.spec.ts:13`), 55 sautés | 572 passés, 55 sautés, 0 rouge (T6, 13:14) | `captures/simplification-verif-npm-test.txt` (avec la charge) |

**Tests sur lesquels s'appuie le rapport, dans ma suite** :
- `vie-locale.spec.ts:831` (R69, Montcher, « Restaurants : 9 800 ») : vert en bureau (1,5 s) et au téléphone.
- `vie-locale.spec.ts:745` (AC-15, les six lignes au caractère près) : vert aux deux largeurs.
- `chrome.spec.ts:13` [limites] : vert, lancé dans la suite.
- Le test instable connu `telephone-feuille.spec.ts:341` est vert.

### 6. Candidats écartés et code mort : le rapport dit vrai
- **`TempsIndisponibles` sert aussi à la vie locale.**
  - Ses usages d'avant la tranche sont dans `FicheServices.tsx` et `Services.tsx`.
  - Le suivi (tâche 2) dit bien « pour ne pas toucher `Services.tsx` ».
- **Le champ `adresse` de `LIGNES_VIE`** vaut la clé pour les six lignes. `src/domain/vieLocale.test.ts` l. 250 l'exige (`[l.cle, l.adresse, …]`).
- **La même recherche dans `LIGNES_VIE` est écrite deux fois** :
  - `ligneVie` dans `vieLocale.ts` l. 104 ;
  - `LIGNES_VIE.find((l) => l.cle === f.cle)!` dans `url.ts` l. 189.
- **`ValeursVie`, `FiltreVie` et `CleNote`** ne servent que dans `vieLocale.ts` (vérifié avec `grep -rlw` dans `src`, `tests` et `scripts`).
- **L'en-tête de `VieLocale.tsx` l. 15** est bien plus courte que les autres lignes.
- **`check`, `sha256` et `PLM`** : chaque script a les siens.
  - `PLM` n'a pas la même forme d'un script à l'autre : des entiers dans `vie_locale.py`, des textes dans `services.py`.
  - L'import depuis `services.py` est limité à `arrondi, code_carte, fixe, mediane, plus_petit` (l. 112).
- **Le garde-fou de `main()`** ne liste que `--extrait-equipements`, `--extrait-ages` et `--retraits` (l. 748). L'option `--rangs` est lue dans le seul mode de test (l. 698). Le constat est exact.
- **`lire_temps`** suit bien le même schéma que `lire_carreaux` de `services.py` (l. 232-273) : mémos des durées et des populations, commune résumée au fil de la lecture, arrondissements réunis à la fin.
- **Le test l. 831 lit la fiche sans attendre le fichier.**
  - `ficheDeCarte` → `ouvrir` n'attend que `data-carte-prete` (`tests/e2e/lib/carte.ts` l. 185).
  - `textesBruts` lit ensuite la fiche par `allTextContents()`, sans attente.
  - La capture du constructeur montre la fiche encore à « Chargement des temps… » quand le test a lu. Le constat est exact.
- **Aucun code mort créé par la tranche** : je retrouve le même résultat que le constructeur.
  - Python : 94 noms de premier niveau dans `vie_locale.py`, tous lus (relevé par `ast`, `captures/simplification-verif-equivalence.txt`).
  - TypeScript : chaque export de `vieLocale.ts` est lu ailleurs, sauf les trois types ci-dessus, qui servent aux signatures publiques. `ecrireVieLocale` ne sert qu'aux tests, comme `ecrireServices` avant lui. `noUnusedLocals` est actif et les types passent.

## Remarques (pas des échecs)
- **Un doublon que le rapport ne signale pas.** `ValeursVieFixture` (`vieLocale.ts` l. 57) et `ValeursVie` (l. 16) sont le même type, `Record<CleVie, number | null>`, sous deux noms. Seul le commentaire les distingue : l'âge en années dans la fixture, en dixièmes dans le fichier. Le second nom documente l'unité ; il n'y a rien à corriger.
- **Une heure de départ différente.** Le suivi dit « Simplification : lancée … à 13:35 », mais le commit du suivi est à 13:29:51 et le premier refactor à 13:34:12. L'heure du rapport du constructeur (13:30) est la plus juste. C'est sans effet.
- **Le test l. 831 reste exposé à la course que le constructeur signale.** Il est vert ici avec une charge de 7 à 9, mais il peut retomber sur une machine plus chargée. La correction proposée par le constructeur (attendre « Restaurants » dans la fiche avant de lire) touche un fichier de test : c'est à l'orchestrateur et à Vincent de décider.

## Ce que j'ai écrit
- **Ce rapport.**
- **Mes sorties**, dans `captures/` :
  - `simplification-verif-npm-test.txt` ;
  - `simplification-verif-unit.txt` ;
  - `simplification-verif-typecheck.txt` ;
  - `simplification-verif-build.txt` ;
  - `simplification-verif-vie-locale-py.txt` ;
  - `simplification-verif-equivalence.txt`.
- **Mes scripts jetables**, dans le scratchpad seulement : `equivalence.py`, `noms.py`, `suite.sh` et l'ancienne version extraite du script.
- **`public/data/vie-locale.json`** a été réécrit par la relance demandée, à l'identique (même empreinte, `git status` propre).
- Je n'ai rien commité ni poussé, et je n'ai touché ni au code, ni aux tests, ni aux données servies.
