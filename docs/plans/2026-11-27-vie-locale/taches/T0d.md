# Tâche 0d — Le tableau de crédibilité
Statut : question · Début 23:42 (reprise ; premier constructeur de 22:24 environ à 23:30) · Fin 23:55 · Commits : 7c5e720..(commit de ce rapport)

Le tableau est écrit, complet et commité. **Le statut est « question » parce que la condition d'arrêt de la tâche est atteinte** : 2 des 7 communes connues ont une valeur de l'autre côté d'une pastille d'après une autre source. Je n'ai pas tranché à la place de Vincent si ces deux écarts « comptent ».

## Ce que l'utilisateur peut faire maintenant
Rien de nouveau sur le site (tâche de mesure). Vincent a un tableau à juger : [credibilite-vie-locale.md](../credibilite-vie-locale.md) — les six valeurs des 7 communes qu'il connaît face à d'autres sources, les 10 premières et les 10 moins peuplées en réglages extrêmes, 18 petits villages, les villages à 100, les cas douteux avec la ligne de retrait proposée, et ses cases à cocher.

## Critères
| AC | Test (fichier · nom) | Résultat |
|---|---|---|
| aucun (« Tests : aucun critère » dans le plan) | — | — |

Preuve attendue par le plan, à la place : « le tableau rempli, chaque ligne avec sa source ; en tête, le nombre de cas du mauvais côté d'une pastille, parmi les 7 communes connues et parmi les extrêmes » → fait, section « En bref » du tableau :
- 7 communes connues : **2 sur 7** (Mende, soins 77 / IGN 74, seuil 75 ; Saint-Véran, restaurants 9 / OpenStreetMap 11, seuil 10) ; 40 valeurs sur 42 du même côté ; 4 seuils d'âge non tranchés.
- 10 premières au prix de départ : 4 communes sur 10 (11 valeurs). 10 moins peuplées, loyer « Sans limite » : 8 sur 10 (12 valeurs). Sur ces 23 valeurs : 12 sont des trous d'OpenStreetMap (l'Annuaire des entreprises trouve les commerces), 2 non tranchées (Corse), 9 viennent des temps de l'IGN, toutes sur la pastille 75.
- 18 petits villages : 6 « autre côté » sur le réglage de leur lot, dont 4 trous d'OpenStreetMap ; 2 cas douteux (Curel, Partinello).
- « Soins ou culture à 100 dans un village » : trouvé pour la culture (23 communes de moins de 500 habitants à 100), pas pour les soins (plus haute : 99).

## Preuves
- `/Users/mouga/git-repository/carte-ou-vivre/docs/plans/2026-11-27-vie-locale/credibilite-vie-locale.md` — le tableau (2026-11-27 23:50)
- `…/captures/T0d-tableaux.txt` — le détail ligne par ligne, assemblé par `T0d-tableaux.py` ; finit par les comptes « 7 connues : 2 commune(s) avec au moins un drapeau sur 7 » (23:48)
- `…/captures/T0d-listes.txt` — les listes, calculées par `evaluer` de `src/domain/score.ts` (chargé par Vite) sur les vrais fichiers de `public/data/`, les communes étant d'abord écartées par les valeurs du fichier (22:49, premier constructeur ; script relu : conforme)
- `…/captures/T0d-detail.txt` — recalcul par sorte, 0 écart avec le fichier servi (22:31)
- `…/captures/T0d-ign.txt`, `T0d-ecart-ign.txt` — culture et soins refaits avec l'itinéraire IGN ; écart d'ensemble (22:40, 22:48)
- `…/captures/T0d-osm.txt` (50 communes, 23:30) et `T0d-osm-reprise.txt` (51 communes, Krautwiller redemandé, 23:46)
- `…/captures/T0d-entreprises-osm.txt`, `T0d-entreprises-controle.txt` — Annuaire des entreprises, et le contrôle qui montre qu'il répond 0 pour la Corse (23:45)
- `…/captures/T0d-insee-age.txt`, `T0d-professions.txt`, `T0d-coiffeurs.txt`, `T0d-entreprises.txt` — âge, praticiens, coiffeurs, 9 demandes à la main (22:37 à 22:45)
- `…/mesure-tache-0.md`, section « Tâche 0d » — heures, comptes, ce qui n'est pas couvert

## Suite de tests
- `npm run test:unit` (23:51:23) : « Test Files  29 passed (29) » · « Tests  484 passed (484) »
- `npm run typecheck` : `tsc --noEmit -p .`, aucune erreur
- Pas de suite Playwright ni de build (tâche de données, règle du plan).
- `git diff --quiet HEAD -- public/data scripts/data src tests docs/specs docs/plans/2026-11-27-vie-locale/plan.md` : code 0 (23:51). `scripts/data/vie-locale-retraits.csv` : 1 ligne (les titres), inchangé.

## Ce que j'ai repris tel quel, et ce que j'ai refait
- **Repris tel quel** (premier constructeur, relus) : les dix scripts `T0d-*.py` / `.mjs` et leurs sorties `detail`, `ign`, `ecart-ign`, `insee-age`, `professions`, `listes`, `coiffeurs`, `entreprises.txt`, `osm.txt` ; la leçon. `T0d-osm.txt`, dernier fichier écrit avant la coupure, était complet (50 communes sur 51, lignes de total présentes).
- **Fini** : `T0d-entreprises.py --depuis-osm` n'avait jamais tourné (pas de `.json`) : lancé (28 communes) ; 6 demandes de contrôle ; `T0d-tableaux.py` n'avait jamais produit de sortie : lancé, sortie gardée.
- **Refait** : la seule commune sans réponse d'OpenStreetMap (Krautwiller), redemandée une fois au même serveur : réponse reçue.
- **Changé** : trois lignes dans `T0d-tableaux.py` (les réponses de l'annuaire pour la Corse sont écartées) ; une phrase ajoutée à la leçon.
- **Écrit** : le tableau, la section de `mesure-tache-0.md`, ce rapport.

## Décisions prises à la place de Vincent
- Décision : compter « du mauvais côté » **à la lettre** (dès qu'une autre source passe un seuil), donc 2 communes sur 7, et m'arrêter — la définition de la tâche est mécanique et ne donne ni source qui tranche ni marge ; le premier constructeur allait vers « sur le fil, compté à part » — coût si c'est faux : un aller-retour avec Vincent pour rien ; l'inverse aurait construit la page sur des notes qu'il aurait pu refuser.
- Décision : culture et soins sont confrontés à l'itinéraire IGN depuis la mairie (choix du premier constructeur, gardé) — c'est une autre mesure du même trajet, pas un annuaire — coût : l'IGN est plus long de 17 % en médiane, ce qui fabrique des écarts sur la pastille 75 (9 sur 9 dans les listes extrêmes).
- Décision : les soins ne sont pas confrontés à l'annuaire santé de l'Assurance maladie, que le plan nommait (page vide sans navigateur) ; à la place, praticiens installés d'après l'Insee — coût : la moitié « praticiens » de la note de soins n'est recoupée par aucune source qui mesure la même chose.
- Décision : l'âge est confronté à la fiche Insee de la commune, tirée du même recensement — coût : une erreur du recensement ne se verrait pas ; je ne connais pas d'autre source publique d'âge par commune.
- Décision : les réponses « 0 » de l'Annuaire des entreprises pour la Corse sont écartées (contrôle : 0 restaurant à Cargèse) — coût : 3 valeurs restent non tranchées (services de Cargèse, d'Aléria, de Partinello).
- Décision : chaque commune des listes extrêmes est confrontée sur cinq réglages, pas seulement « celui qui surprend le plus » (le plan en demandait un) — coût : plus de drapeaux à lire, dont beaucoup de trous d'OpenStreetMap.
- Décision : trois lignes de retrait sont **proposées** (Curel, Le Mont-Saint-Michel, Champniers, commerces), aucune écrite ; aucune pour Partinello (non tranché), Mende ni Saint-Véran — coût : nul tant que Vincent n'a pas jugé.
- Décision (décidé par Claude) : forme du tableau — un « En bref » chiffré, des cases à cocher, « site / autre source » dans chaque case, le détail renvoyé dans `captures/T0d-tableaux.txt` — coût : à refaire si Vincent le veut autrement.

## Fichiers touchés hors de la liste de la tâche
- `docs/plans/2026-11-27-vie-locale/mesure-tache-0.md` — section « Tâche 0d » ajoutée à la fin et une ligne de renvoi (demandé par le brief ; rien d'effacé).
- `docs/solutions/2026-11-27-credibilite-par-pastille-…md` et `docs/solutions/README.md` — la leçon du premier constructeur et l'index (demandé par le brief).
- `captures/` : dix scripts au lieu d'« un script jetable » (le plan en prévoyait un ; le premier constructeur en a écrit un par source).
- Hors dépôt : `data-raw/vie-locale-credibilite/` (cache des réponses, non versionné).

## Tests existants modifiés
- aucun

## Leçons écrites
- `docs/solutions/2026-11-27-credibilite-par-pastille-mesurer-l-ecart-entre-les-deux-sources.md` (premier constructeur ; j'y ai ajouté le zéro de l'annuaire pour la Corse).

## Ce que la preuve ne couvre pas
- Aucune source ne prouve une absence : les trois cas « douteux » ne sont pas prouvés faux.
- « Commerce d'un hameau compté dans une commune étendue » n'est pas mesuré en propre.
- Les sorties du premier constructeur ont été relues, pas relancées (sauf OpenStreetMap, relu depuis son cache) ; les requêtes à l'IGN et à l'Insee n'ont pas été refaites.
- Les écarts des 6 villages à 100 et les valeurs hors du réglage de leur lot ne sont pas dans les comptes de tête ; ils sont dans le détail.
- La page « Restaurants » du site de Saint-Véran a été lue par un outil qui résume la page : le compte de 4 est celui qu'il a rendu.

## Question pour Vincent
**2 des 7 communes connues sont de l'autre côté d'une pastille d'après une autre source (Mende, soins 77 contre 74 ; Saint-Véran, 9 restaurants contre 11) : est-ce qu'on construit la page sur ces notes ?**

Ce que ça change pour toi : soit on continue ce soir, soit la tranche s'arrête ici jusqu'à ta réponse.

1. **Continuer** (ma recommandation) — tu juges que ces deux écarts ne sont pas des erreurs : Mende tient à 3 points sur un calcul de temps différent (écart habituel entre les deux calculs : 2 points), Saint-Véran à 2 restaurants qu'OpenStreetMap est seul à voir (annuaire : 8 ; site du village : 4). Coût : rien à refaire ; il reste vrai qu'une note à moins de 5 points d'un seuil ne dit pas sûrement de quel côté la commune est.
2. **Continuer, et le dire dans la fiche** — même chose, plus une phrase dans les limites de la fiche (« une note proche d'un seuil peut tomber de l'autre côté »). Coût : un texte de la spec à amender (H221), une demi-heure (estimation).
3. **Arrêter et revoir la règle** — tu juges qu'une des deux est fausse, ou que les seuils sont trop fins : retour en /spec (paliers de temps de D6, ou seuils des pastilles), tâches 0b et 0c à relancer, AC-20 à recaler. Coût : une demi-journée (estimation), et la page attend.
