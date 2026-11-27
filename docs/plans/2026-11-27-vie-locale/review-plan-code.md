# Relecture du plan « vie locale » face au code
2026-11-27, 20 h 40 · relecteur neuf, lecture seule (aucun build, test, script de données ni téléchargement lancé) · plan relu : [plan.md](plan.md), brouillon du 2026-11-27 à 19 h 45, inchangé depuis.

**Bilan : 2 bloquants, 3 majeurs, 19 mineurs.** Aucun test protégé ne casse à coup sûr avec les décisions du plan : le 7e paramètre d'`evaluer`, le champ facultatif `vie`, le chargement à la carte prête et la route de test tiennent tous face au code. Les défauts sont ailleurs : deux tâches de données ne peuvent pas être faites telles qu'écrites (0c s'arrête à coup sûr sur l'en-tête des fichiers de la Drees, 0d demande une liste qui n'existe pas), et deux arrêts de /build sont très probables (forme des lignes, poids du fichier).

Gravités : **bloquant** = ne peut pas être fait tel qu'écrit, ou s'arrête à coup sûr ; **majeur** = arrêt probable ou reprise de travail ; mineur = imprécision à corriger dans le texte.

**Ce fichier remplace une première version écrite à 20 h 05 par un passage interrompu de la même relecture.** Chaque constat a été revérifié sur le code. Ce qui a changé : le constat sur l'en-tête des fichiers de la Drees passe de « probable » à **bloquant, prouvé** (les trois fichiers sont maintenant dans `data-raw/`, voir 1.9) ; le constat sur `sharedStrings` est levé (les quatre classeurs en ont) ; deux constats descendent de majeur à mineur (import de `services.py`, export de `Temps`) parce que le plan a déjà un repli ou que la suite de tests les attrape ; trois constats sont nouveaux (1.9, 1.10, et deux lignes de plus en 5.4).

Mes mesures (scripts jetables hors du dépôt, lecture seule) : largeurs de texte lues dans `public/fonts/SourceSans3-*.woff2` (table des chasses, sans crénage : à 1 px près) ; poids simulé avec les vrais codes de `public/data/communes.json` et des valeurs tirées au hasard selon les répartitions de `mesures.md` ; en-têtes des quatre classeurs de la Drees lus avec le même algorithme que `feuille_xlsx`.

---

## 1. Fichiers, fonctions, options et numéros de ligne cités

**1.1 — mineur. `NBSP` et `entier` de `format.ts` ne sont pas exportés.**
Preuve : `src/domain/format.ts` l. 8 (`const NBSP`) et l. 10 (`function entier`) ; `src/domain/services.ts` l. 75 a sa propre copie de `NBSP`. La tâche 1 les cite comme entrées et met les libellés de la fiche dans `vieLocale.ts`, alors que `raisonTexte` (dans `format.ts`) a besoin des libellés de `vieLocale.ts` : risque d'import en rond `format.ts` ↔ `vieLocale.ts`.
Correction : écrire en tâche 1 que `vieLocale.ts` a ses propres `NBSP` et mise en forme des milliers (comme `services.ts`) et n'importe rien de `format.ts`.

**1.2 — mineur. `etats.spec.ts` « l. 46-56 et 75-91 » : les deux tests visés sont l. 42-56 et l. 78-91.**
Preuve : `tests/e2e/etats.spec.ts` l. 42 (début du test du chargement) et l. 78 (« sans WebGL ») ; l. 75-76 sont la fin du test d'avant.
Correction : écrire « l. 42-56 et 78-91 ».

**1.3 — mineur. « troisième nombre » de `vm.loadavg` désigne la mauvaise valeur.**
Preuve : la sortie est `{ 1.97 2.90 4.24 }` ; la leçon `docs/solutions/2026-11-27-attendre-une-machine-calme-lire-la-bonne-charge.md` (l. 6-8) dit `$3` d'awk parce que l'accolade compte, soit le **deuxième** nombre ; le troisième nombre est la charge sur 15 minutes.
Correction : écrire « `$3` d'awk, le deuxième nombre (5 minutes) ».

**1.4 — mineur. Tâche 2a, sortie 1 : « sans elle, toutes les pages de test voient "Vie locale indisponible." » est faux.**
Preuve : `playwright.config.ts` l. 27-33, le serveur des tests est `npx vite`, qui sert `public/` ; depuis la tâche 0b, `public/data/vie-locale.json` existe : sans la route, les tests recevraient le **vrai** fichier (34 746 communes, aucun code 99xxx de la fixture), donc « pas de chiffre » partout, pas une erreur.
Correction : garder « à faire en premier », avec la vraie raison : sans la route, les tests lisent le vrai fichier.

**1.5 — mineur. Les `.headers` des deux fichiers de l'Insee n'ont ni `Last-Modified` ni adresse.**
Preuve : `data-raw/bpe-2025/BPE25.zip.headers` et `data-raw/rp-2023/…zip.headers` (seulement `date:`, et aucune adresse) ; les quatre `.headers` de `data-raw/drees-apl/` ont `Last-Modified: Tue, 21 Jul 2026 16:11:45 GMT`. La tâche 0a dit « Last-Modified lu dans leur `.headers` » pour les six.
Correction : pour BPE et recensement, noter `last_modified: null`, la date de téléchargement de l'en-tête `date`, et écrire l'adresse du fichier en dur dans `sources.py`.

**1.6 — mineur. Le modèle `--codes-postaux` de `sources.py` n'est pas le bon pour `--vie-locale`.**
Preuve : `scripts/data/sources.py` l. 239-265 : `--codes-postaux` réduit la liste à télécharger, passe par la boucle générale, puis appelle toujours `licence_codes_postaux()` (l. 263), sans rapport avec la vie locale ; `--services` (l. 235-237) sort tout de suite. Et les six fichiers ne sont pas dans `SOURCES` : les y ajouter les ferait télécharger par tout lancement sans option.
Correction : dire « branche à part qui sort tout de suite, comme `--services` ; les six fichiers hors de `SOURCES` ».

**1.7 — mineur. « En-tête ligne 8, données dès la ligne 10 » (H220, repris par la tâche 0c) n'est vrai pour aucun des quatre fichiers.**
Preuve (lecture des classeurs) : dans les quatre, l'en-tête est à la ligne **9** du tableur, une ligne d'unités à la ligne 10, les données à partir de la ligne **11**. `feuille_xlsx` ne garde pas le numéro de ligne et saute les lignes absentes du fichier (`scripts/data/communes.py` l. 126-139) : la ligne 8 manque chez les généralistes (en-tête = 8e ligne lue) et existe, vide, dans les trois autres (en-tête = 9e ligne lue). Le titre de la colonne retenue finit par une espace (« APL aux médecins généralistes de 65 ans ou moins␠ »). Les nombres sont écrits en flottants longs (« 1.7889999999999999 », « 15553.999999999991 » ; la même commune a « 15554 » chez les kinés).
Correction : trouver l'en-tête par son texte (« Code commune INSEE », comme `densite()`, `communes.py` l. 145), comparer les titres sans espaces de bord, sauter la ligne d'unités (code vide), lire les nombres en `Decimal`.

**1.8 — mineur. Le script de mesure de réaction demande la version construite sur le port 4180.**
Preuve : `docs/plans/2026-11-26-services-revision/captures/T1-mesure-reaction.mjs` l. 3, 9 et 12 (`vite preview`, `http://localhost:4180`). La tâche 2b ne parle ni de `npm run build` ni du port.
Correction : ajouter à la tâche 2b « `npm run build`, `npx vite preview --port 4180`, puis le script ».

**1.9 — mineur (à dire à Vincent). Les trois fichiers de la Drees « qui manquent » sont dans `data-raw/drees-apl/` depuis 20 h 29.**
Preuve : `apl-chirurgiens-dentistes.xlsx` (4 908 165 octets, sha256 `4ea8993bdecd3f374956e660b911543d1db7311c89185e3c3c6703100e999d26`), `apl-infirmiers.xlsx` (4 993 560 octets, `88ccec68ad2785f61540d63cf45e28721ffaef9656b2df48a28cd22fd53a56fd`), `apl-kinesitherapeutes.xlsx` (5 178 955 octets, `0670e8b29c5fee5fddffaa6b9f53c5d5d9e49e5c7634b2ca423ac9cbbe8bf366`), chacun avec son `.headers` (téléchargés le 27/11/2026 à 19 h 29 GMT). Ils ont été téléchargés pendant cette relecture, **pas par elle** (elle ne télécharge rien), et avant la validation du plan, qui range ce téléchargement dans « Accordé par Vincent en validant ce plan ». Le plan les dit aussi « environ 7 Mo chacun » : ils font 4,9 à 5,2 Mo.
Correction : écrire en tâche 0a « les six fichiers sont là : `--vie-locale` ne télécharge que ceux qui manqueraient, note et contrôle les six empreintes » avec les trois sha256 ci-dessus, et retirer ce téléchargement de la liste des accords (ou y dire qu'il est déjà fait).

**1.10 — mineur. Les aides et le jeu de `services.spec.ts` cités comme modèles ne sont pas exportés.**
Preuve : `tests/e2e/services.spec.ts` l. 15 (`const SIX_SERVICES`), l. 21-22 (`fiche`, `liste`), l. 293 (`adresse`), l. 310 (`raisonsFiche`) : aucun `export` ; et Playwright refuse qu'un fichier de tests en importe un autre. Le plan dit que le jeu « 6 communes · vie locale » est « le jeu de `services.spec.ts`, plus `vie_locale` ».
Correction : écrire « recopiés dans `vie-locale.spec.ts` (4 lignes pour le jeu), jamais importés ; `services.spec.ts` n'est pas touché pour les exporter ».

---

## 2. Décisions de « À respecter dans chaque tâche »

**2.1 — bloquant. Tâche 0c, (c) : « si l'en-tête n'a pas la disposition du fichier des généralistes, arrêt » s'arrête à coup sûr.**
Preuve (feuille « APL 2024 » des quatre fichiers, ligne 9) :
- généralistes, 8 colonnes : A « Code commune INSEE », B « Commune », C « APL aux médecins généralistes », D « … de 65 ans ou moins », E « … de 62 ans ou moins », F « … de 60 ans ou moins », G « Population standardisée 2022 pour la médecine générale », H « Population totale 2022 » ;
- dentistes, infirmiers, kinés, **5 colonnes** : A « Code commune INSEE », B « Commune », C « APL aux chirurgiens-dentistes » / « APL aux infirmières » / « APL aux kinésithérapeutes », D « Population standardisée 2022 pour les … », E « Population totale 2022 ».
La disposition diffère (la population totale est en H d'un côté, en E de l'autre) : la condition d'arrêt du plan et celle de H220 tombent sur des fichiers sains. Les colonnes E et F des généralistes ne sont citées ni par la spec ni par le plan.
Correction : remplacer par « colonnes repérées par leur titre, dans chaque fichier : "Code commune INSEE", le titre qui commence par "APL aux" (pour les généralistes : celui qui contient "65 ans ou moins"), celui qui commence par "Population standardisée", "Population totale 2022" ; arrêt seulement si un de ces titres manque ou est en double » ; H220 à amender dans le même sens (dispositions connues : les deux ci-dessus).

**2.2 — mineur. « Même code que R52 par import de `services.py` » : cinq fonctions se réutilisent telles quelles, la lecture de l'extrait non.**
Preuve : `scripts/data/services.py` — `mediane` (l. 177), `arrondi` (l. 189), `plus_petit` (l. 171), `fixe` (l. 155), `code_carte` (l. 163) sont pures. `lire_carreaux` (l. 232-273), `ajouter` (l. 207) et `nouvelle_commune` (l. 203) lisent la table `TYPES` des services (l. 66-78) : sur l'extrait de la vie locale, le contrôle des colonnes (l. 243-244) arrête le script, sauf à remplacer `services.TYPES` de l'extérieur avant l'appel (possible sans toucher le fichier, mais fragile). Trois autres points : (a) avec `python3 -I`, le dossier du script n'est pas dans le chemin d'import : il faut `sys.path.insert(0, …)` comme `emploi.py` l. 49-50 ; (b) l'import ne lit aucun fichier et n'écrit rien (`main()` gardé l. 502 ; seule `SANS_CARREAUX`, l. 219, est calculée) ; (c) `MODE_TEST` (l. 143) est calculé à l'import d'après les options du script appelant : avec `--extrait-temps`, il vaut faux, et un `check` de `services.py` qui échoue (celui de `fixe`, muet sinon) écrit sur la sortie standard, là où `vie_locale.py` écrit son JSON.
Correction : écrire en tâche 0c « importer seulement `mediane`, `arrondi`, `plus_petit`, `fixe`, `code_carte` ; `vie_locale.py` a sa propre lecture de l'extrait (une ligne = une part de population, résumée commune par commune) et son propre `check` ; `services.py` n'est pas touché ».

**2.3 — mineur. Export de `Temps` : un test protégé compare la liste entière des `span` et des `button` de « Services ».**
Preuve : `tests/e2e/services.spec.ts` l. 340-347 (`contenu.locator('span, button')` comparé par `toEqual` à 30 textes), l. 746-747 (les trois premiers `p, span, button`), l. 297 (nom du bouton `^10\smin$`). Le plan dit seulement « aucun changement visible ni de nom accessible » : un libellé enveloppé dans un `span`, ou un `span` caché ajouté, casse AC-1 de services sans rien changer à l'écran. La suite entière de la tâche 2a l'attraperait, au prix d'un tour de 12 à 20 min.
Correction : ajouter à la sortie 3 de la tâche 2a « aucun `span` ni `button` de plus dans "Services" ; le libellé est le texte direct du bouton ; sans libellé fourni, il reste "<n> min" avec l'espace insécable ».

**2.4 — mineur. Une commune de `communes.json` peut être absente du fichier de la vie locale.**
Preuve : `tests/e2e/proches-etats.spec.ts` l. 262-267 sert un `communes.json` où Quaibleu a le code 99006, absent des autres fichiers servis par `servirFixture`. Le modèle à suivre est `tempsDe` (`src/domain/services.ts` l. 85-87 : commune absente = aucun chiffre).
Correction : écrire « une commune absente du fichier n'a aucun chiffre ; `lireVieLocale` ne compare pas ses codes à ceux de `communes.json` ».

---

## 3. Ce que le plan oublie et que le code impose

**3.1 — bloquant. Tâche 0d, sortie (2) : « les 10 premières communes de la liste […] loyer "Sans limite" » n'existe pas.**
Preuve : `src/domain/score.ts` l. 278 (`actif` faux sans prix, mer, montagne ni proche) et l. 353-357 (aucune note, donc aucun score, donc `classement` vide) ; `tests/e2e/liste.spec.ts` l. 45-58 (loyer « Sans limite » : « Fixe un loyer ou une distance à la mer pour classer les communes. », zéro ligne). Les quatre filtres de vie locale ne notent pas (D2) : avec eux et le loyer « Sans limite », la page n'a pas de liste, donc pas de « 10 premières ». La phrase vient de H227 de la spec.
Correction : écrire « au prix de départ (1 200 € pour 52 m²), les 10 premières de la liste avec ces quatre filtres ; et, loyer "Sans limite", le nombre de communes qui restent colorées, avec les 10 plus peuplées ». Pour garder l'ordre de la page sans attendre la tâche 1 : écarter d'abord les communes par les valeurs du fichier, puis appeler l'`evaluer` d'aujourd'hui (le filtre ne change ni les scores ni l'ordre) ; modèle : `docs/plans/2026-10-18-mairies/captures/T0-mesure-10-premieres.test.ts.txt`. H227 à amender dans le même sens.

**3.2 — mineur. La clé React des raisons n'est corrigée qu'en tâche 3, alors que les raisons de vie locale s'affichent dès la tâche 2a.**
Preuve : `src/ui/Fiche.tsx` l. 36 et 85 (`cleRaison` renvoie `r.critere`, donc « vie » pour toutes les lignes) ; `Fiche.tsx` n'est dans la liste de fichiers ni de 2a ni de 2b. Deux lignes de vie locale qui écartent la même commune (AC-9, tâche 2b) donnent deux fois la même clé : avertissement de React dans la console de la tâche 2a à la tâche 3.
Correction : mettre `Fiche.tsx` (la clé seule) dans la tâche 2a.

**3.3 — mineur. Deux pièges de texte manquent à « Textes interdits ».**
Preuve : `tests/e2e/fiche.spec.ts` l. 76 refuse `NE PASSE PAS` dans le texte rendu de la fiche (les titres en capitales comptent) ; `tests/e2e/services.spec.ts` l. 71 cherche « Médecin » sans tenir compte de la casse dans les lignes de liste (`li`) de la fiche, en mode strict, et la phrase des limites de H221 contient « médecins ».
Correction : ajouter « aucun titre en capitales de la fiche ne contient "ne passe pas" ; la phrase des limites est un paragraphe, jamais une ligne de liste ».

**3.4 — mineur. Tests du téléphone : aucun décalage en dur trouvé ; la liste des candidats est incomplète et contredit une condition d'arrêt.**
Preuve : les tests qui font défiler « Critères » le font par rapport à leur cible (`tests/e2e/lib/feuille.ts` l. 30-35 ; `services.spec.ts` l. 827 ; `telephone-feuille.spec.ts` l. 124-131, 295, 534-541 comparent un défilement à lui-même) ; aucun nombre de pixels de défilement en dur dans `tests/e2e/`. Non cités par le plan alors qu'ils défilent sous « Vie locale » : `emploi.spec.ts` (tests au toucher), `proches-clavier-iphone.spec.ts`, `services.spec.ts` l. 788-851. Pour ce dernier, l'accord « décalage » contredit « rien d'autre dans ce fichier » et la condition d'arrêt de la tâche 3. Non prouvé par la lecture : les tests qui placent un champ par rapport au clavier dépendent du défilement fait par le code, pas d'une hauteur.
Correction : dire « aucun décalage attendu ; un test du téléphone qui tombe est relancé seul trois fois, puis arrêt et question », et retirer la liste de candidats.

---

## 4. Listes de fichiers et ordre des tâches

**4.1 — majeur. La tâche 2a est trop chargée et sa liste dépasse 8 dès qu'on compte tout.**
Preuve : 6 fichiers cités (`carte.ts`, `App.tsx`, `Services.tsx`, `VieLocale.tsx`, `Settings.tsx`, `vie-locale.spec.ts`), plus `Fiche.tsx` (constat 3.2), plus le message d'erreur de la catégorie : le composant qui existe, `TempsIndisponibles`, a son texte écrit en dur (`src/ui/FicheServices.tsx` l. 19-37, « Temps des services indisponibles. »), donc soit `FicheServices.tsx` entre dans 2a, soit 2a écrit une copie que la tâche 3 devra fusionner ; plus le type de l'état du fichier (modèle `EtatServices`, `src/domain/services.ts` l. 73), que la tâche 1 ne crée pas, donc `src/domain/vieLocale.ts` ; plus « au besoin un test du téléphone ». Total : 9 à 10. La tâche porte aussi la mesure de la forme des lignes à deux largeurs et trois critères.
Correction : couper en deux — 2a-1 : route de test, type de l'état (ou en tâche 1), chargement dans `App.tsx`, `TempsIndisponibles` généralisé (texte en paramètre), passage par `Settings.tsx` ; 2a-2 : `Temps` exporté, `VieLocale.tsx`, forme des lignes, clé des raisons, AC-1 à AC-3.

**4.2 — mineur. Fichiers manquants dans quatre listes.**
Preuve : tâche 0c, `scripts/data/services.py` (la décision (a) prévoit de le toucher en dernier recours ; sans objet si la correction 2.2 est retenue) ; tâche 2b, `mesure-tache-0.md` (la mesure de réaction y est notée) ; tâche 3, `src/ui/VieLocale.tsx` et `src/ui/Settings.tsx` (AC-18 joue les états inactif et erreur de la catégorie, construits en 2a : un correctif y retourne) ; tâche 4, `progress.md` (cité en sortie).
Correction : compléter les quatre listes.

Ordre des tâches : rien d'impossible. Chaque critère est placé après ce dont il a besoin : `ecrireVieLocale` (0b) avant la route de `carte.ts` (2a) ; `Reglages.vie`, `evaluer` et les textes des raisons (1) avant AC-2 (2a) ; le bloc de la fiche (3) avec AC-7, AC-10 et AC-15 ; l'aide `sousChomage` changée dans la tâche même qui ajoute le bloc (3). Seule la tâche 0d demande un classement avant que le filtre existe dans la page : voir 3.1.

---

## 5. Estimations chiffrées

**5.1 — majeur. Forme des lignes : avec le modèle cité (`Ligne` et `Temps` de « Services »), « Satisfaisante » déborde aux deux largeurs ; la forme B dépasse 350 px ; l'arrêt de la tâche 2a est presque sûr si le plan ne fixe pas la grille.**
Largeurs mesurées en `pastille` (13 px) : « Satisfaisante » 70,0 px ; « Diversifiée » 56,8 ; « Limitée » 40,8 ; « Bonne » 35,4 ; « Restaurants » 65,3 ; « Commerces » 64,8 ; « Services de proximité » 116,4 (« Services de » 61,3, « proximité » 52,6) ; « Âge moyen » 60,1.
- Place utile : bureau, panneau de 340 px (`taille-reglages`, `src/theme/tokens.ts` l. 61) moins la bordure et `p-4` (`src/ui/Settings.tsx` l. 43) = **306 px** ; à 390 px, **358 px**.
- Avec la grille de `Ligne` (2/5 – 3/5, `src/ui/Services.tsx` l. 118-122) et trois cases égales (`grid-cols-3`, l. 89, rembourrage `p-1` de `CASE`, l. 39), la place du texte d'une case est 50,8 px en bureau et **61,2 px à 390 px** : « Satisfaisante » (70,0) déborde aux deux largeurs. Un constructeur qui mesure avec le modèle cité conclura « forme B » partout.
- Forme B à 390 px : 4 × 66 + 2 × 86 + 5 écarts de 8 + filet 17 ≈ **490 px** (≈ 455 px si « Au moins » et « Sous » sont sur la ligne du libellé) : au-delà de 350 px, donc arrêt.
- La forme A est possible à 390 px avec une **autre grille** : 1/4 – 3/4 (`grid-cols-4`, libellé sur une colonne, cases sur trois, classes déjà employées, `src/ui/CadreDeVie.tsx` l. 42) donne 83,5 px au libellé (« Services de » / « proximité » sur deux lignes) et 79,5 px au texte de chaque case ; à 375 px, 79,75 et 75,75 px. Un partage 1/3 – 2/3 laisse 69,3 px : il manque 0,7 px.
- En bureau, la forme A ne tient pas avec trois cases égales : 3 × (70,0 + 8) + 4 de filets et de bordure + 8 d'écart + un libellé d'au moins 65,3 px (« Restaurants » ne se coupe pas) = **311 px pour 306**. Elle ne tiendrait qu'avec des cases de largeurs inégales (un autre composant que `Temps`) ou en rognant le rembourrage des cases sous le plus petit jeton d'espacement.
- Conséquence : la seule issue sous 350 px est « forme A au téléphone, forme B (ou cases inégales) en bureau », que le plan permet (« le bureau et le téléphone peuvent différer ») mais que le contrat de design interdit (`docs/design/vie-locale/README.md`, « une seule forme, pas un mélange »).
Correction : écrire dans la tâche 2a « téléphone : forme A en grille 1/4 – 3/4, pas la grille de `Ligne` ; bureau : forme B (A demande 311 px pour 306) ; si A ne tient pas à 390 px, arrêt », et amender le README du design pour permettre les deux formes (choix à montrer à Vincent avant /build).

**5.2 — majeur. Poids du fichier : environ 210 Ko en `brotli -q 3`, pas 150 ; la limite de 200 Ko est à pile ou face.**
Calcul (refait pour cette version, deux tirages : 209 688 et 210 136 octets) : vrais codes, **26 Ko** à eux seuls ; six colonnes simulées : commerces 20 Ko, restaurants 17, services 20, culture 37, soins 38, âge en dixièmes **49** ; fichier entier **210 Ko** (244 Ko en `gzip -9`, 868 Ko brut). Les vraies valeurs se ressemblent un peu plus d'une commune voisine à l'autre que des tirages au hasard : fourchette 190 à 215 Ko. La spec (H224) estimait « moins de 120 Ko », le plan « environ 150 Ko ». Repère : `services.json` pèse 264 Ko en `brotli -q 3` pour une limite de 350 Ko en gzip.
Correction : décider avant /build ce qui se passe au-dessus de 200 Ko (par exemple limite portée à 250 Ko), au lieu d'un arrêt en tâche 0c ; H224 à amender.

**5.3 — mineur. Hauteur de la forme A : 333 px, soit 17 px de marge sous la limite.**
Calcul : une ligne = case de 44 px (`min-h-toucher`, `Services.tsx` l. 39) + bordure du groupe 2 = 46 px (le libellé sur deux lignes fait 32,5 px, « Au moins » sous le libellé 31,9 px : ils tiennent dedans) ; 6 × 46 + 5 × 8 (`gap-2`) + filet (8 + 1 + 8) = 333 px. Le plan dit « 6 × 52 px + un filet ≈ 330 » (bon ordre de grandeur, mauvais détail), la spec (H226) ≈ 300.
Correction : écrire 333 px attendus, et que tout ajout (marge, titre sur sa propre ligne) fait franchir 350 px.

**5.4 — mineur. Fiche en bureau : trois lignes du bloc passeront sur deux lignes.**
Calcul : fiche de 320 px (`taille-liste`), 286 px utiles (`src/ui/Fiche.tsx` l. 59) ; libellé en 15 px, valeur en 15 px gras (`src/ui/FicheServices.tsx` l. 58-63), écart 8 : « Services de proximité » 134,4 + 8 + « offre satisfaisante (65) » 144,1 = 286,5 px ; « Services de proximité » + « aucun service recensé (0) » 161,9 = 304,3 px ; « Culture » 46,4 + 8 + « aucune offre culturelle accessible (0) » 235,9 = 290,3 px. À 390 px (358 px utiles), tout tient sur une ligne.
Correction : le signaler à la relecture de design (retour à la ligne accepté, ou valeur sous le libellé), et ajouter une capture de bureau d'une fiche à « aucun service recensé ».

---

## Vérifié, exact

**Fichiers et repères du code**
- `src/App.tsx` : `chargerTemps` (l. 55), `charger(avecServices)` et son `Promise.all` (l. 62-74), `servicesOuverture` (l. 110), l'effet des temps (l. 139-150, gardé par `prete` et `tempsPrets`), `tempsFiltre` (l. 275), l'appel d'`evaluer` (l. 277), `avecDelai` et `DELAI_DONNEES_MS` (`src/domain/chargement.ts` l. 36 et 5).
- `src/domain/score.ts` : `Reglages` (l. 120-129), `Raison` (l. 162-192), `evaluer` à 6 paramètres (l. 274) ; ordre des raisons : mairie (l. 324-327), métiers (l. 329-334), proches, puis services (l. 347-351) : la place « après la mairie, avant les métiers » existe.
- `src/domain/services.ts` : `filtresServices` (l. 186), `raisonService` (l. 208, population 0 lue dans la commune), `EtatServices` (l. 73). `src/domain/url.ts` : `lireAdresse` (l. 127), `ecrireAdresse` (l. 155), lecture locale de `services` (l. 102), `mairie` puis `metier` (l. 164-165). `src/domain/format.ts` : `raisonTexte` (l. 300, `switch` sans cas par défaut : une variante de `Raison` sans texte ne compile pas), `resumeVieLocale` (l. 167).
- `src/ui/Services.tsx` : `CASE` (l. 38), `montrer` et `auFocus` (l. 47-52), `Temps` (l. 72), `Ligne` (l. 115). `src/ui/Categorie.tsx` : `refBouton` (l. 14) pour rendre le focus au titre. `src/ui/VieLocale.tsx`, `Settings.tsx` (l. 59), `Fiche.tsx` (`cleRaison` l. 36), `FicheServices.tsx` (`h3` focalisable l. 49, `TempsIndisponibles` l. 19), `Mentions.tsx` (mention des temps d'accès l. 44-45).
- `tests/e2e/lib/carte.ts` : `servicesJson` (l. 123), `servirFixture` (l. 153), commentaires « AC-1 » l. 23 et « AC-14 » l. 28. `services.spec.ts` : `sousChomage` l. 39-44, l. 72, l. 176-195, l. 200, l. 731-761, `retenirServices` l. 118, `/^Services/` l. 301 ; `toEqual` l. 54, 157, 186, 682. `mairies.spec.ts` l. 55 et l. 343.
- Données : `sources.py` (`--codes-postaux`, `licence_codes_postaux()` l. 207, `sha256()` l. 143, `lire_api()` l. 151, téléchargement de tout sans option) ; `services-extrait.sql` (commande DuckDB l. 14, dossier temporaire l. 30, `.shell` en une chaîne l. 51, contrôles l. 219-228 ; « 6 Go » dans ses messages vaut bien 6 Gio, l. 91) ; `T0c-1-extraire-bpe.py`, `services.test.ts` (l. 15, `execFileSync('python3', ['-I', …])`), les deux tableaux de crédibilité et les trois leçons citées existent ; `brotli` dans `/opt/homebrew/bin` ; DuckDB 2.0.0 et son extension `httpfs` présents dans le dossier cité ; 24 Gio libres.
- Empreintes recalculées, égales à celles de la spec : `BPE25.zip` `afb4d8bd…02e0c4`, recensement `48e2c39b…480fa7`, généralistes `21c73def…4d75a2`, `services-carreaux.csv.gz` `5a901bf3…5923`.
- `BPE25.csv` a les colonnes `DEPCOM`, `DEP`, `TYPEQU`, `TYPERESTO`. Le recensement a les colonnes `GEO`, `GEO_OBJECT`, `AGE`, `SEX`, `OBS_VALUE`. `v_mvt_commune_2025.csv` a les mouvements `21` du 01/01/2025 de 15141 vers 15031, 15035, 15047, 15171 (et une ligne de 15141 vers elle-même, à ne pas prendre pour un recalage). La feuille « APL 2024 » existe dans les quatre classeurs, 34 890 lignes de données chacune.

**Décisions techniques qui tiennent**
- **7e paramètre d'`evaluer`** : un seul appel hors tests (`App.tsx` l. 277), 6 arguments ; les 39 appels des tests en passent 6 au plus : aucun appel à changer.
- **`Reglages.vie` facultatif et absent** : les tests comparent l'objet entier par `toEqual` (`url.test.ts` l. 6, 11, 17, 32, 86 ; `mairies.test.ts` l. 150) et testent l'absence par `in` (`mairies.test.ts` l. 148, `services.test.ts` l. 201, `emploi.test.ts` l. 283) : même motif. Aucun code ne reconstruit les réglages champ par champ (`App.tsx` l. 84, `VieLocale.tsx` l. 27, `Services.tsx` l. 63 recopient le reste). `resumeVieLocale` est testé dans `mairies.test.ts` l. 180-185, comme le dit la tâche 1.
- **Chargement à la carte prête, à côté des services** : relu test par test : à la lecture, rien ne les fait tomber (ils n'ont pas été lancés). `services.spec.ts` l. 172-196 et l. 726-762 comptent les demandes `/data/` autres que `services.json` **après** l'erreur des services : la demande de la vie locale part avant ce compte et n'est pas refaite, à condition que les deux fichiers aient chacun leur effet et leur compteur (ce que le plan dit). `etats.spec.ts` l. 42-56 et 78-91 : la carte n'est jamais prête, donc aucun second « Réessayer ». `services.spec.ts` l. 706 (`alert` absent de toute la page) tient parce que la route sert le fichier. `mairies.spec.ts` l. 221-231 (pastilles de la mairie actives dès la carte prête) tient parce que le plan les laisse actives pendant le chargement du fichier. `recherche.spec.ts` l. 63-81 note toutes les demandes mais ne refuse que celles d'un autre site.
- **Annonces** : 10 tests lisent `role=status` (le plan dit 7) et 3 guetteurs observent la page (le plan dit 2 : `services.spec.ts` l. 137, `proches-fiables.spec.ts` l. 277 et 636) ; la règle du plan (aucune zone d'annonce nouvelle, `alert` seulement en erreur) les garde tous verts ; « Vie locale indisponible. » ne contient pas « trajets indisponibles », que plusieurs tests de `proches-fiables.spec.ts` refusent dans toute la page (l. 183, 196, 242, 277, 522).
- **Route de test pour tous les jeux** : tous les fichiers de tests passent par `servirFixture` (seul `composants.spec.ts` ne l'utilise pas, il ouvre `demo.html`) ; `fumee.spec.ts` refuse toute erreur de console : la route évite de lire le vrai fichier. Le motif `'vie_locale' in it` suit celui de `temps_services` (`carte.ts` l. 127).
- **Lecteur de `.xlsx`** : `feuille_xlsx` (`communes.py` l. 116) s'importe sans effet (`emploi.py` l. 50 le fait déjà ; `main()` gardé l. 511). Sans `xl/sharedStrings.xml`, il s'arrêterait par une erreur brute (l. 124), mais les quatre classeurs de la Drees en ont un.
- **Noms des groupes et des boutons** : les aides existantes cherchent leurs groupes par nom exact (`services.spec.ts` l. 297-298, 550, 555) ou dans le groupe « Mairie élue en 2026 » (`mairies.spec.ts` l. 56-58) ; aucune ne confond « Services de proximité », « Diversifiée » / « Divers », « 10 » / « 10 min » ou « 50 ans » / « 50 000 » (les expressions de `cadre-de-vie.spec.ts` et `categories.spec.ts` exigent « 000 »).
- **Titre de niveau 3** du bloc de la fiche : `mairies.spec.ts` l. 55 cherche un niveau 2 ; `sousChomage` peut s'arrêter au titre « Vie locale » dans les trois états du bloc (ses quatre comparaisons par `toEqual` et l. 284-286 restent justes).
- **Lectures de la fiche ailleurs** : `emploi.spec.ts` l. 31-36 et 46 (trois lignes après « Mairie »), `mairies.spec.ts` l. 237-242 (lignes qui commencent par « Mairie : »), `raisonsFiche` (`services.spec.ts` l. 310, toujours lue par `toContain`) et les `toContain` des autres fichiers ne sont pas touchés par un bloc en fin de fiche ; « / 100 » et « qui pass » n'apparaissent dans aucun texte de R69 ni de H221 ; la phrase des limites ne commence pas par « Temps en voiture » (`services.spec.ts` l. 72).
- **Mentions** : tous les tests les lisent par `toContainText`, aucun ne compare le texte entier ni l'ordre.
- **Garde-fou des commits** (lu : sa description et son expression des tests sautés, `guard-commit.py` de studio, l. 22-33 et 71-75) : il ne signale ni l'ajout de lignes dans `carte.ts`, ni le changement de `sousChomage`, ni `test.skip(info.project.name !== 'mobile', …)` d'AC-19 (il ne retient que les tests sautés sans condition et les tests à identifiant de critère perdus) ; les tests « AC-11 … » à « AC-14 … » et « AC-20 … » de `scripts/data/vie_locale.test.ts` sont bien dans un fichier qu'il lit.
- **Jetons et classes** : `grid-cols-4` et `col-span-3` passent `scripts/check-tokens.mjs` ; le contrôle parcourt aussi `src/domain/`, sans texte de la tranche qui le déclenche.
- **Fixture** : les âges décimaux de la fixture (43,4 ; 37,9 ; 39,6 ; 47,8 ; 40,5 ; 42,0) donnent des dixièmes entiers exacts une fois multipliés par 10 ; arrondir quand même à l'écriture, jamais tronquer.
- **Hauteur de la forme A** : l'ordre de grandeur du plan (≈ 330 px) est juste (333 px).
