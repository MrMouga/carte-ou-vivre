# Vérification de la tâche 4 — Les six filtres, l'adresse, les mentions et le téléphone
Vérificateur neuf · 2026-12-14, de 17:08 à 17:45 · version vérifiée : `03bc162` (code de `2bab92c`)

**Verdict : non confirmé, pour un seul motif.** Trois tests ne vérifient pas tout leur « then » : les valeurs entre parenthèses d'AC-6, AC-8 et AC-9 ne sont vérifiées nulle part (détail au point 3). Tout le reste se reproduit :
- la suite entière est verte, avec les chiffres du rapport ;
- les adresses et les mentions sont justes mot pour mot ;
- les comptes sur les vraies données sont exacts ;
- la mesure de vitesse tient le nouveau repère de Vincent.

Le défaut vient de la forme des critères plus que du code : la liste n'affiche pas ces valeurs (D2), et le bloc de la fiche qui les montrera n'arrive qu'en tâche 5. Deux issues :
- compléter ces trois tests en tâche 5, en lisant le bloc de la fiche ;
- ou faire dire par Vincent que ces parenthèses ne sont que des explications.

## 1. Rapport, commits, état du dépôt
- `git log --oneline c689c07..HEAD` : `ac30c21`, `2bab92c`, `816342c`, `8678253`, `f2a5a6b`, `03bc162`. Tous les commits nommés par le rapport et par la reprise existent.
- `git status --short` : seul ` M docs/journal.md`. Le dépôt est propre.
- Sections du rapport : toutes présentes. Il y a « Ce que l'utilisateur peut faire », « Critères », « Preuves », « Suite de tests », « Décisions », « Fichiers hors liste », « Tests existants modifiés », « Ce que la preuve ne couvre pas », « Leçons », « Question » et le « Complément de l'orchestrateur ».

## 2. Suite entière, types, build (relancés par moi)
Conditions de départ : lancée à 17:09, port 4173 libre, charge sur 5 minutes de 3,39 au départ. Pendant la suite, cette charge est montée à 10,28 au plus (relevé toutes les 30 s : `captures/T4-verif-charge.txt`). Aucune écriture dans le dépôt pendant Playwright : la sortie allait dans le scratchpad, copiée ensuite.

| Commande | Sortie complète | Résultat | Rapport |
|---|---|---|---|
| `npm test` | `captures/T4-verif-npm-test.txt` | « Test Files  29 passed (29) » · « Tests  527 passed (527) » · « check-tokens : 50 fichier(s), aucune valeur arbitraire » · « 54 skipped » · « 559 passed (18.9m) » · code de sortie 0 · **0 rouge** | 527 · jetons verts · 54 · 559 : **identique** |
| `npm run typecheck` | `captures/T4-verif-typecheck.txt` | code de sortie 0 | identique |
| `npm run build` | `captures/T4-verif-build.txt` | code de sortie 0 ; `dist/version.txt` = `03bc162…` = `HEAD` | identique |

Le test instable connu (`telephone-feuille.spec.ts:341`) n'est pas tombé.

## 3. Les critères, test par test
Chaque critère a un test qui porte son id dans le titre, dans `tests/e2e/vie-locale.spec.ts` (l. 472, 490, 504, 514, 532, 555, 591, 639 ; H222 l. 619).

Je les ai relancés seuls, aux deux largeurs (`--grep "AC-(4|5|6|8|9|16|17|19) |H222"`, sortie `captures/T4-verif-taches-seules.txt`) : « 17 passed, 1 skipped ». Le test sauté est AC-19 en bureau, et seulement lui.

**Recalcul à la main avant de lire les tests**, à partir de la fixture d'`acceptance.json` :
- AC-4, « 3 » : Rhinval 52 (3, égal au minimum), Portmer 46, Grandeville 31, Quaibleu 9. Raison de Terrebasse « Restaurants 2 : sous ton minimum de 3 ».
- AC-4, « 10 » : Portmer, Grandeville, Quaibleu ; Rhinval écartée par « Restaurants 3 : sous ton minimum de 10 ».
- AC-5 : avec « 30 », 5 communes ; avec « 60 », 4 communes, Terrebasse écartée par « … 40 : sous ton niveau « Satisfaisante » (60) ».
- AC-6 : 4 communes, avec leur culture 78, 83, 100, 95 ; Terrebasse écartée par « Culture 36 : … ».
- AC-8, « 42 ans » : Rhinval (39,6) et Grandeville (37,9). Quaibleu (42,0, égal au plafond) et Portmer (43,4) sont écartées. Avec « 50 ans » : 5 communes.
- AC-9 : Grandeville seule, « 4 choix ». Terrebasse : « Mairie : sans étiquette, hors des mairies choisies » (R38), puis « Restaurants 2 : sous ton minimum de 10 », sans raison de commerces ni d'âge.
- AC-19 : Portmer 46, Grandeville 31, Quaibleu 9.

Ce recalcul est celui des tests, valeur pour valeur, sauf ce qui suit.

| Critère | Ce que le test vérifie du « then » | Ce qui manque |
|---|---|---|
| AC-4 | les deux adresses, la case cochée, « 4 communes » et la liste dans l'ordre avec les scores, la raison de Terrebasse, « 3 communes », la raison de Rhinval | rien |
| AC-5 | les deux adresses, les 5 communes (Terrebasse 65 incluse), « 4 communes », la raison de Terrebasse | rien |
| AC-6 | l'adresse, « 4 communes » dans l'ordre avec les scores, la raison de Terrebasse | **les valeurs de culture entre parenthèses (78), (83), (100), (95)** |
| AC-8 | l'adresse, « 2 communes » (Rhinval, Grandeville), Quaibleu absente de la liste avec sa raison « Âge moyen 42,0 ans… » (égalité au plafond écartée), la raison de Portmer, puis « 50 ans » : 5 communes | **(39,6) et (37,9)** |
| AC-9 | l'adresse, « 1 commune » (Grandeville 31), « 4 choix » une fois repliée, la mairie puis les restaurants (raisons consécutives, plus strict que le « then »), aucune raison qui commence par « Commerces » ou « Âge moyen » | **(mairie Gauche, 100, 400, 37,9)** |
| AC-16 | les trois réécritures mot pour mot, les cases cochées, V1X80 connu par la page (bouton « Retirer Infirmiers et sages-femmes ») | rien |
| AC-17 | les trois textes, 5 des mentions plus anciennes, « en bas » (en bureau : suivi seulement du compte collé ; à 390 px : dernier élément de chaque onglet) | rien, avec deux réserves (en dessous) |
| AC-19 | la place de « Vie locale » et les sept groupes dans l'ordre, un vrai toucher, « Diversifiée » cochée, `vie=commerces:75`, la liste des 3 communes | rien |
| H222 | les trois raisons consécutives et dans l'ordre, aucun message d'erreur « same key » | rien |

**Échec (morceaux de « then » non vérifiés)** : les valeurs entre parenthèses d'AC-6, AC-8 et AC-9 ne sont lues nulle part. Elles ne peuvent d'ailleurs pas l'être aujourd'hui dans la page :
- la ligne de la liste ne montre que le rang, le nom, le score, le loyer et la mer (son `aria-label`), et la liste reste inchangée (D2) ;
- `src/ui/Fiche.tsx` n'a pas encore de bloc « Vie locale » (R69, tâche 5).

Le rapport ne le dit pas. Les titres de ses tests AC-6 et AC-8 omettent ces valeurs, et il annonce que « les huit critères passent ».

**Réserves sur AC-17**, non bloquantes :
- `toContainText` de Playwright ramène les espaces à une seule, si bien que le test ne distingue pas une espace insécable d'une espace ordinaire. Je l'ai vérifié à part (point 9).
- Le test ne vérifie pas l'ordre « après la mention des temps d'accès aux services ». Je l'ai vérifié à part, et `T4-preuve.txt` le vérifie aussi.

## 4. Preuves citées
Tous les fichiers `captures/T4-*` cités existent. Ils sont datés de 13:19 à 13:51, après le début de la tâche à 13:14 ; `T4-npm-test.txt` et `T4-charge.txt` ont été copiés par l'orchestrateur à 16:32.

Fichiers ouverts :
- `T4-preuve.txt` : vraie page, fond « ign », toutes les lignes « ok ». On y trouve 4 426 communes pour `vie=commerces:75`, puis 4 994, 10 555, 4 122 et 1 223, et les trois liens d'AC-16 avec « Infirmiers et sages-femmes » affiché.
- `T4-rouge-avant-le-code.txt` : « 2 failed, 1 skipped, 15 passed ». Les deux rouges sont les AC-17, sur « Expected substring: "Commerces, restaurants, services et lieux culturels : …" ».
- `T4-contre-epreuve.txt` : « 3 failed », chacun pour la raison que donne le rapport (3 communes au lieu de 4, 3 au lieu de 2, `metier` avant `vie`).
- `T4-relance-r71-73.txt` : « 3 passed ».
- `T4-reaction-fond-uni.txt` et `T4-reaction-fond-ign.txt` : leurs médianes donnent bien les écarts du tableau du rapport (+ 146 · + 135 ; + 140 · + 100 ; « Ville dense » + 231 · + 232 ; + 227 · + 205).

## 5. Fichiers changés hors de la liste de la tâche
`git diff --stat c689c07..HEAD` montre, hors de la liste :
- `captures/T4-preuve.mjs`, nommé et expliqué dans le rapport ;
- les sorties et captures de `captures/` (des preuves) ;
- `taches/T4.md` (le rapport) ;
- `STATE.md` et `progress.md`, écrits par l'orchestrateur (`ac30c21`, `f2a5a6b`), comme le dit la reprise.

Côté code, seul `src/ui/Mentions.tsx` a changé. `git diff c689c07..HEAD -- src/domain` est vide.

## 6. Tests existants modifiés
`git diff --stat --diff-filter=MDR c689c07..HEAD -- tests src scripts` donne deux fichiers :
- `tests/e2e/vie-locale.spec.ts` : + 213 / − 1. La seule ligne retirée est l'import de `./lib/feuille`, élargi à `amenerEnBas`, `mobile` et `onglet`. Le rapport le dit, avec sa raison (le premier constructeur, pour servir aux nouveaux tests). La raison tient : aucun test ni aucune assertion des tâches 2 et 3 n'a changé.
- `src/ui/Mentions.tsx` (pas un test) : + 6 / − 1. La ligne retirée est réécrite à l'identique, avec les trois textes insérés avant « Gares grandes lignes : ».

Aucun `.skip`, `.only` ni `.fixme` ajouté, hors celui d'AC-19 demandé par le plan.

## 7. Intouchables
- `git diff --quiet c689c07..HEAD -- public/data/services.json scripts/data/services.py scripts/data/services-extrait.sql docs/specs` : code de sortie 0.
- `acceptance.json` : dernier commit `ba61c9e` (tâche 3), hors de `c689c07..HEAD`, donc non modifié.

## 8. Conditions d'arrêt
La condition de la tâche est « un critère qui ne peut pas passer tel qu'écrit ». Il y a deux points :
- **Les parenthèses d'AC-6, AC-8 et AC-9.** Lues comme « la liste montre (78) », ces critères ne peuvent pas passer tels qu'écrits avant la tâche 5. Le constructeur ne s'est pas arrêté, ne l'a pas signalé, et ne les a pas vérifiés.
- **La vitesse (H163).** Le constructeur s'est arrêté dessus, alors que le plan dit « un dépassement n'arrête pas /build, il est présenté à la démo ». C'était une prudence de trop, pas un défaut, et Vincent a tranché depuis.

## 9. Contre-épreuves propres à la tâche

**(1) Recalcul d'abord, puis comparaison** : voir le point 3.

**(2) AC-16, ouvert par moi dans la page.**
- Méthode : serveur de dev sur le port 4190, fixture « 6 communes · vie locale » servie par `servirFixture` (fichier d'emploi de la fixture d'emploi compris), spec jetable du scratchpad. Sortie : `captures/T4-verif-page-fixture.txt`.
- Aux deux largeurs :
  - `…vie=age:42,age:50,commerces:50,bars:3` → `/?loyer=1200&vie=age:42`, et seule « 42 ans » est cochée dans « Vie locale ».
  - `…metier=V1X80&vie=restaurants:3&mairie=gauche` → `/?loyer=1200&mairie=gauche&vie=restaurants:3&metier=V1X80`, avec « 3 » et « Gauche » cochées et « Infirmiers et sages-femmes » affiché.
  - `vie=soins:10` → `/?loyer=1200`, rien de coché.
- Les autres cases enfoncées du panneau (« Louer », « Appartement », « Total », « Toutes ») sont les réglages par défaut d'autres catégories.
- **Contre-épreuve** : `metier=A9Z99` (code inconnu) → `/?loyer=1200&mairie=gauche&vie=restaurants:3`. Le code est retiré.
- Le test d'AC-16 passe bien par la page, avec les métiers connus.

**(3) AC-17, mot pour mot.**
- Texte du pied de page relu dans la page, en bureau (panneau « Réglages ») et à 390 × 844 (onglets « Critères » et « Les 10 premières »).
- Les trois textes de H225 s'y trouvent **à l'octet près**. Ils ont des espaces ordinaires, comme `details.md`, aucune U+00A0, et les mêmes dates et parenthèses.
- Ils sont dans l'ordre, après « Temps d'accès aux services … (équipements 2025) » (position 1063) et avant « Gares grandes lignes » (1514) : 1231, 1355, 1459.
- Le texte entier, une fois ces trois textes retirés, est **identique caractère pour caractère** au pied de page d'avant le code (chaîne « Received string » de `T4-rouge-avant-le-code.txt`). Aucune mention n'est perdue.
- Place du bloc : en bureau, il est suivi seulement du compte (`p role=status`) ; au téléphone, c'est le dernier élément de chaque onglet.
- Le diff de `Mentions.tsx` n'ajoute que ces trois textes et un commentaire.

**(4) AC-19.** Le test tourne au projet mobile, au toucher (`hasTouch`, `page.touchscreen.tap`) ; il est sauté en bureau, et seulement là. Il vérifie le « then » en entier : « Les 10 premières » montre 3 communes, Portmer (17) 46 en tête.

**(5) H222 en mode développement** (serveur de dev, React en mode dev, scripts `@vite/client` présents), fiche de Terrebasse :
- les trois premières lignes sont « Commerces 60 : sous ton niveau « Diversifiée » (75) », « Restaurants 2 : sous ton minimum de 3 » et « Âge moyen 47,8 ans : au-dessus de ton plafond de 42 ans » ;
- il y a une espace insécable avant « : », autour de « Diversifiée » et avant « ans » ;
- la console ne contient que les messages de Vite et de React DevTools : **aucun avertissement de clé, aucune erreur**.

Le test lui-même ne filtre que les messages qui contiennent « same key » ; il ne verrait pas un avertissement « unique "key" prop ». C'est sans effet aujourd'hui.

**(6) Réaction, mesurée par moi.**
- Méthode : version construite `03bc162`, `vite preview --port 4181`, vraies données, script du constructeur `captures/T4-mesure-reaction.mjs` relu puis lancé tel quel. Processeur ralenti 4 fois, 1 440 × 900, 15 essais par sens, 2 tours, dans la même session ; « 1 » des restaurants, « Ville dense » et le témoin sont remesurés dans chaque tour.
- Sorties : `captures/T4-verif-reaction-fond-ign.txt` et `captures/T4-verif-reaction-fond-uni.txt`.

| Passage (17:30 à 17:36) | Témoin, prix | « 1 » restaurants décochée | « Ville dense » décochée | Écart restaurants − Ville dense |
|---|---|---|---|---|
| **Vrai fond Plan IGN**, tour 1 | 336 ms | 468 (**+ 132**) | 587 (+ 251) | − 119 |
| Vrai fond Plan IGN, tour 2 | 374 ms | 505 (**+ 131**) | 588 (+ 214) | − 83 |
| Fond uni local (style remplacé par le script, comme le modèle), tour 1 | 315 ms | 420 (**+ 105**) | 536 (+ 221) | − 116 |
| Fond uni local, tour 2 | 289 ms | 420 (**+ 131**) | 522 (+ 233) | − 102 |

- Le vrai fond IGN a servi dès la première ouverture, sans fond de secours ni nouvel essai ; je n'ai pas eu à couper `data.geopf.fr`.
- Charge sur 5 minutes : de 7,3 à 9,5 (1 minute : jusqu'à 15,3 vers 17:33).
- Le repère accepté par Vincent tient : **l'écart de « 1 » restaurant (+ 105 à + 132) est dans chaque tour 83 à 119 ms sous celui de « Ville dense » (+ 214 à + 251)**.
- C'est le même ordre de grandeur que le rapport : restaurants + 100 à + 151 contre « Ville dense » + 205 à + 232, 80 à 105 ms de moins.
- L'ancienne limite fixe (+ 115) est dépassée dans 3 tours sur 4, comme chez le constructeur.

**(7) Vraies données.**
- Méthode : recompte Python indépendant (jointure par code INSEE entre `communes.json` et `vie-locale.json`, loyer `Math.round(m2*52) <= 1200`, règles de R68), comparé à la page construite (vrai fond IGN). Sortie : `captures/T4-verif-comptes.txt`.
- `/?loyer=1200&vie=commerces:60,restaurants:10,age:50` : **1 273** en Python, **« 1 273 communes passent tes critères »** dans la page.
- Comptes du rapport retrouvés : 4 994 (page et Python), 1 223 (page et Python), 10 555, 4 122, 4 426 et 13 994 (Python). Sans rien de coché : 34 674.

**(8) Tests existants** : voir le point 6. Rien de retiré ni de changé, hors l'import ; aucun `.skip`, `.only` ni `.fixme` en plus.

**(9) Textes interdits et contrôles.**
- `git diff c689c07..HEAD -- src | grep -n '^+' | grep -n '/ 100\|qui pass\|Commerce alimentaire\|role="status"\|aria-live'` ne rend rien.
- Le contrôle des jetons est vert.
- `git diff c689c07..HEAD -- src/domain` est vide.

**(10) Captures.** Toutes font moins de 600 Ko (352 764 octets au plus). J'en ai ouvert quatre :
- `T4-criteres-390x844-six-lignes.jpg` : onglet « Critères » à 390 px, titre « Vie locale », lignes Commerces, Restaurants (« Au moins »), Services de proximité et Culture, avec leurs trois cases entières.
- `T4-criteres-390x844-six-lignes-suite.jpg` : de Restaurants à Âge moyen (« Sous », 38 / 42 / 50 ans), puis le filet. Le compte affiché est 34 674 et le fond est le vrai Plan IGN.
- `T4-mentions-1440x900.jpg` : en bas du panneau, les trois textes après « Temps d'accès aux services », puis le compte collé.
- `T4-mentions-390x844-liste.jpg` : en bas de « Les 10 premières », 4 426 communes, les trois textes au même endroit.

Écart mineur : le rapport parle de « quatre lignes à la fois », alors que la seconde capture en montre cinq. C'est sans effet.

**(11) Ma suite entière** : 559 passés, 54 sautés, 0 rouge, comme le rapport (voir le point 2).

## Ce que cette vérification ne couvre pas
- Un vrai téléphone ou un vrai ordinateur : Chromium avec rendu logiciel.
- Le bloc « Vie locale » de la fiche (tâche 5), donc les valeurs entre parenthèses.
- Les crans de vie locale autres que « 1 » des restaurants pour la vitesse.
