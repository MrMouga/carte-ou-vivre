# Relecture de design — vie locale (écrans construits)
Statut : terminé

Date : 2026-12-15 · Mode : review · Version relue : http://localhost:4210 (construite depuis 406f138, vraies données) · Relecteur neuf, premier regard de design sur ces écrans (pas de passe /ui pour cette tranche).
Méthode : scripts Playwright hors du dépôt (Chromium avec SwiftShader), bureau 1 440 × 900 à la souris et au clavier, téléphone 390 × 844 au toucher. Fichier de la vie locale bloqué puis retenu pour voir l'erreur et le chargement. Contrastes **mesurés** dans la page : couleur calculée du texte (avec l'opacité) sur le fond réel. Fond IGN chargé à chaque ouverture. Aucune erreur de page.
Captures : `captures/design-*.jpg` (toutes sous 250 Ko).

## Résumé
- **Rien de bloquant, rien de majeur.** La catégorie et le bloc de la fiche reprennent fidèlement les motifs de « Services » : mêmes cases de 44 px, même état coché, même focus, même erreur avec « Réessayer ». Tous les textes ont un contraste d'au moins 5,95:1. Les textes de R64, R68, R69 et R71 sont exacts à l'écran.
- **Cinq constats mineurs**, du plus gênant au moins gênant :
  1. les pastilles « Limitée / Satisfaisante / Diversifiée » ne disent pas qu'elles sont un minimum ;
  2. en bureau, « Vie locale » est longue (mesure et options plus bas) ;
  3. « (0) » se retrouve seul sur sa ligne dans 43 % des fiches en bureau ;
  4. « Mairie élue en 2026 » a le style d'un sous-titre alors que c'est un réglage comme les six autres ;
  5. le bloc de la fiche est sous la ligne de flottaison.
- **Le plus important** : le n° 1. Cocher « Limitée » peut se lire « je veux une offre limitée », alors que cela garde aussi les communes « Diversifiée ». À tester à la démo avec une question simple, avant de changer quoi que ce soit.

## Bloquant
Aucun.

## Majeur
Aucun. Deux constats auraient pu y être (n° 1 et n° 2). Je les laisse en mineur, faute de preuve : aucun utilisateur observé, et aucune règle de la spec ni critère WCAG n'est enfreint.

## Mineur

**m1. Les quatre lignes à niveaux (« Commerces », « Services de proximité », « Culture », « Soins ») ne disent pas que la pastille cochée est un minimum.** Ce que ça coûte : quelqu'un qui coche « Limitée » peut croire qu'il ne garde que les communes à l'offre limitée. En réalité, il garde aussi toutes les communes « Satisfaisante » et « Diversifiée » (R68 : note ≥ 30).
  - Où : catégorie « Vie locale », bureau et téléphone. Voir `design-1440-categorie-vide.jpg` et `design-390-categorie-cochee.jpg`.
  - Pourquoi je le relève :
    - Le mot « limitée » est péjoratif. La fiche s'en sert pour décrire une offre faible : « offre limitée (30) » à Saint-Véran (`design-1440-fiche-saint-veran-filtre.jpg`).
    - Dans la même catégorie, deux lignes sur six donnent leur sens (« Au moins » pour « Restaurants », « Sous » pour « Âge moyen », H212). Les quatre autres sont aussi des seuils mais ne disent rien.
    - « Emploi » évite le problème avec « Partout / Beaucoup / Le plus ».
  - Réf : heuristique de Nielsen n° 2 (parler la langue de l'utilisateur), n° 4 (cohérence) ; H212.
  - Pourquoi mineur et non majeur : ce n'est pas observé chez un utilisateur. C'est un choix de la spec (H212 ne traite que les lignes à nombres). À vérifier à la démo.

**m2. (Déjà connu, mesuré.) En bureau, la catégorie « Vie locale » occupe presque tout le panneau.**
  - Mesures, panneau de 797 px de haut visible :
    - les six lignes font **477 px** (494 px avec l'écart et le filet) ;
    - la catégorie entière fait **661 px**, soit 83 % de la hauteur visible. Ouverte, on ne voit jamais à la fois son titre et la catégorie suivante ;
    - le panneau fait 2 679 px, soit 3,4 écrans ;
    - le titre « Services » est à 1 672 px du haut, soit 2,1 écrans à faire défiler.
  - Au téléphone, la forme A tient en **316 px** pour les six lignes, chacune de 46 px (sous la limite de 350 px de H226).
  - Où : `design-1440-categorie-vide.jpg` (bureau) ; `design-1440-services.jpg` ; `design-390-categorie-cochee.jpg` (téléphone).
  - Mon avis : **ce n'est pas un problème qui empêche quoi que ce soit.** Le panneau défile et chaque catégorie se replie. Le vrai coût : en bureau, les catégories du bas (« Emploi », « Tes proches », « Services ») se découvrent moins bien, et l'œil voit surtout des pastilles de vie locale. Il y a aussi un détail de lecture : le nom d'une ligne est à 4 px de ses cases mais à 8 px seulement des cases de la ligne du dessus, donc les lignes se suivent sans respiration (lisible, mais serré).
  - Ce qu'on peut faire : voir les options de la recommandation R2.
  - Réf : H226 (ne fixe rien pour le bureau) ; README de design « Forme des lignes ».

**m3. (Déjà connu ; plus fréquent qu'écrit.) En bureau, « Services de proximité : aucun service recensé (0) » prend deux lignes, et « (0) » reste seul sur la seconde.**
  - Le suivi dit « peut se retrouver seul ». En réalité, c'est le cas de **toutes** les communes à 0 en services de proximité : **14 882 sur 34 746 (43 %)**, compté sur le fichier servi.
  - Le nom passe aussi sur deux lignes (« Services de / proximité »).
  - Même défaut pour « Culture : aucune offre culturelle accessible (0) » (9 communes, par exemple Ersa 2B107).
  - Au téléphone, aucune des lignes regardées ne passe à la ligne (bloc de 358 px).
  - Par ailleurs, « (0) » n'apprend rien de plus que « aucun service recensé ».
  - Où : `design-1440-fiche-apremont.jpg` (Apremont 01011), `design-1440-fiche-libelles-longs.jpg` (Ersa 2B107). Comparer avec `design-390-fiche-apremont-bloc-vie.jpg`.
  - Mesures : le bloc fait 286 px de large ; la valeur fait 152 px sur 2 lignes ; le nom, 2 lignes.
  - Réf : R69 ; cohérence avec « Services en voiture » (aucune de ses lignes ne passe sur deux lignes dans les fiches regardées).

**m4. « Mairie élue en 2026 » a le style d'un sous-titre (12 px, gris), alors que les six lignes au-dessus ont le style d'un nom de réglage (13 px, `foreground`).**
  - Ce que ça coûte : le septième réglage de la catégorie paraît secondaire. Son nom a exactement le style de « Au moins » et « Sous », qui ne sont que des précisions.
  - Avant cette tranche, ce style marchait : la mairie était seule dans « Vie locale ».
  - Dans « Services », les groupes placés après un filet (« Scolarité », « Gare ») ont le style des noms de ligne (`text-pastille text-foreground`).
  - Où : `design-1440-categorie-vide.jpg`, bas de la catégorie.
  - Mesure : « Mairie élue en 2026 » 12 px, #5B6664, 5,95:1 ; « Commerces » 13 px, #1F2A2A, 14,76:1.
  - Réf : heuristique n° 4 (cohérence) ; motifs de « Services » (README de design de la tranche).

**m5. Le bloc « Vie locale » de la fiche n'est pas visible à l'ouverture d'une fiche, en bureau comme au téléphone.**
  - Mesures :
    - bureau, fiche d'Auch : le titre « Vie locale » est à 926 px, pour 866 px visibles ;
    - téléphone : le titre est à 873 px, pour 356 px visibles, soit 2,5 écrans à faire défiler.
  - Entre les deux blocs, la phrase des limites de « Services » fait une douzaine de lignes grises (`design-1440-fiche-erreur.jpg`).
  - Ce que ça coûte : quelqu'un qui ne fait pas défiler la fiche ne sait pas que les six repères existent. C'est la conséquence de H221 (bloc en fin de fiche, choisi pour ne pas casser les tests d'emploi).
  - Réf : H221 ; objectif de la spec « chaque fiche donne ces six repères » (rempli, mais loin).

### Déjà connu, confirmé sans aggravation
- **Catégorie pendant le chargement** (décision 2 du suivi) :
  - les 18 cases sont grisées (opacité 50 %, texte à 3,06:1, ce qui est permis pour un contrôle inactif, WCAG 1.4.3) ;
  - elles sont désactivées, donc hors de l'ordre du clavier ;
  - aucun texte n'explique pourquoi (`design-1440-categorie-chargement.jpg`, `design-390-categorie-chargement.jpg`).
  
  Le fichier fait environ 200 Ko. L'attente est courte en pratique, donc ce n'est pas plus grave qu'écrit.
- **Phrase des limites absente en chargement et en erreur** (décision 5) : confirmé (`design-1440-fiche-erreur.jpg`, `design-1440-fiche-chargement.jpg`). Sans les six valeurs, la phrase n'a rien à expliquer, donc je ne vois pas de gêne.
- **Erreur sous le titre de la catégorie** (décision 2) : bien placée, même forme que dans « Services » (`design-1440-categorie-erreur.jpg`, `design-390-categorie-erreur.jpg`). « Réessayer » mesure 63 × 24 px en bureau et 63 × 44 px au téléphone. Après « Réessayer », le focus va au titre « Vie locale » (vérifié).

## Ce qui marche
- **La reprise de « Services » est fidèle.** Cases collées de 101 × 44 px en bureau et 88 × 44 px au téléphone. Case cochée en `primary`, texte blanc à 14,76:1. Focus clavier : contour plein de 2 px, décalé de 2 px, visible (`design-1440-focus-clavier.jpg`). Ordre du clavier logique : les 18 cases dans l'ordre de R64, puis la mairie. Repliée, la catégorie dit « 3 choix » (H213, `design-1440-categorie-repliee.jpg`). Jetons seulement (le contrôle des jetons passe).
- **La forme A au téléphone est compacte et lisible.** 46 px par ligne. « Services de proximité » tient sur deux lignes dans son quart de largeur. « Au moins » et « Sous » sont rangés sous le nom sans ajouter de hauteur. « Satisfaisante » ne déborde pas (`design-390-categorie-cochee.jpg`).
- **Le bloc de la fiche a exactement le rythme de « Services en voiture ».** Texte de 15 px, valeur en demi-gras à droite, filets entre les lignes. Les raisons de R68 sont exactes et dans l'ordre de H222 : Saint-Véran affiche « Commerces 30 : sous ton niveau « Diversifiée » (75) », puis les restaurants, puis l'âge (`design-1440-fiche-saint-veran-filtre-raisons.jpg`). « Pas de chiffre » s'affiche pour Île-de-Sein, « 12 553 » pour Paris avec l'espace insécable. Tous les textes du bloc sont à 5,95:1 ou plus.

## Recommandations
| Constat | Correction proposée (une phrase) | Ce qu'elle coûte |
|---|---|---|
| m1 | À la démo, demander à Vincent : « Je coche "Limitée" pour Commerces, quelles communes restent ? ». S'il hésite, ajouter le titre visible « Au moins » aux quatre lignes, comme pour « Restaurants ». | Question : nulle. Correction : amender H212 (choix de Vincent), puis une valeur par ligne dans `TITRES` de `VieLocale.tsx`. Au téléphone, environ +6 px (la cellule de « Services de proximité » passe à trois lignes) ; en bureau, +80 px, ce qui aggrave m2. |
| m2 | Trois choix à poser à Vincent. (a) Accepter. (b) Mettre « Au moins » / « Sous » sur la même ligne que le nom, en bureau. (c) Passer le bureau en forme A, avec un texte de case à 12 px (`secondaire`) pour que « Satisfaisante » tienne : environ 65 px de texte pour environ 66 px de place (estimation à partir des largeurs mesurées en /breakdown), à vérifier par une mesure. | (a) Rien. (b) Une classe, −40 px. (c) Une classe par breakpoint et la mesure de hauteur à refaire ; −161 px (les lignes passent de 66–86 px à 46 px, comme au téléphone) ; mais le texte des cases ne serait plus à 13 px comme partout ailleurs (écart au contrat, à écrire). Je conseille (a) ou (b), et (c) seulement si Vincent trouve le panneau trop long à la démo. |
| m3 | Mettre `text-balance` sur la valeur (`dd`) dans `FicheVieLocale.tsx`, pour que la coupure tombe en « aucun service / recensé (0) ». Ou retirer « (0) » quand le libellé dit déjà « aucun ». | `text-balance` : une classe, aucun texte changé, aucun test touché. Retirer « (0) » change le texte de R69, donc les attendus du test d'AC-15 : accord de Vincent. |
| m4 | Donner à « Mairie élue en 2026 » le style des noms de ligne (`text-pastille text-foreground`), comme « Scolarité » et « Gare ». | Une classe dans `VieLocale.tsx`. Hauteur +1 à 2 px. Aucun test ne lit ce style, mais vérifier le test de hauteur de H226. |
| m5 | Garder tel quel (H221). Si Vincent veut voir les six repères plus tôt, déplacer la phrase des limites de « Services » sous le bloc « Vie locale » : les deux phrases seraient regroupées à la fin, ce qui remonte le bloc d'environ 190 px et fait entrer son titre dans le premier écran en bureau. | Moyen : cela touche R54 et H159 de la tranche services, ainsi que les tests qui lisent la fin de la fiche. À ne faire qu'à la demande de Vincent. |

## Non jugé
- **Lecteurs d'écran réels** (VoiceOver, NVDA) : je n'ai pas vérifié que « Au moins » et « Sous », reliés au groupe par `aria-describedby`, sont bien annoncés.
- **iPhone réel et Safari**, et **réseau lent réel** : la lenteur a été simulée en retenant le fichier.
- **Zoom à 200 % et largeur de 320 px** (WCAG 1.4.10).
- **H48 à 375 × 548** : couvert par le test hors critère, pas regardé par moi.
- **Mouvement** : aucun dans cette tranche.
- **Justesse des notes** : hors design, c'est le tableau de crédibilité.
