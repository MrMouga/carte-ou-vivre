# Mesure de la tâche 0 — vie locale : sources, extrait, calculs
2026-11-27 · tâches 0a à 0d de /build vie-locale · [plan](plan.md) · Spec : D10, H214, H216, H218, H219, H220, H225 · [mesures de la spec](../../specs/2026-11-27-vie-locale/mesures.md)

# Tâche 0a — les sources figées et l'extrait des temps de culture et de soins (2026-11-27, 21:09-21:26)

## En bref
- Les six fichiers sources sont ceux du plan, à l'octet près (tailles et sha256 égaux) ; la licence du jeu de la Drees, relue par son API, est « Licence Ouverte v2.0 (Etalab) » ; chaque fichier a son `.info.json`.
- Les 13 fichiers régionaux de l'Insee n'ont pas changé (`sources.py --services`, 46 contrôles « ok », 21:10).
- L'extrait des 18 sortes est fait en **5 min 08 s** (21:12:24 → 21:17:32) : **2 342 797 lignes**, même clé (commune, IRIS, carreau) et même population que l'extrait des services, **ligne pour ligne** (0 différence).
- **Aucune sorte « sans temps »** (H216) : les 18 sortes ont un temps chez l'Insee. Points de culture comptés par présence : 0 sur 100 ; points de temps des soins comptés par présence : 0 sur 50. La condition d'arrêt (plus de 30 points de culture, ou plus de 15 des 50 points de soins) n'est pas atteinte.
- **Un écart au texte du plan, sans effet sur le calcul** : dans le classeur des généralistes, les titres « … de 62 ans ou moins » et « … de 60 ans ou moins » finissent eux aussi par une espace (le plan ne la signale que pour « … de 65 ans ou moins »). Les 8 colonnes sont là, une fois chacune.
- `data-raw/services-carreaux.csv.gz` inchangé : sha256 `5a901bf31caf19035cc0817fd7c244a75f36aab2bef461032a9c9cc4a3605923` avant (21:10) et après (21:17).

## Sources — `python3 -I scripts/data/sources.py --vie-locale` (21:13:45)
Sortie entière : [captures/T0a-sources-vie-locale.txt](captures/T0a-sources-vie-locale.txt). Code de sortie 0, **16 contrôles « ok », 0 échec** : rien téléchargé (« déjà là » six fois).

| Fichier (`data-raw/`) | Octets | sha256 | Last-Modified | Téléchargé le | Licence |
|---|---:|---|---|---|---|
| `bpe-2025/BPE25.zip` | 136 936 610 | `afb4d8bd07a66b5f63b68ea9eef16da63413d3ec53d9e77fa4b9ac3c9f02e0c4` | aucun (l'Insee n'en envoie pas) | 2026-11-24 13:07:01 | Licence Ouverte 2.0 (« Mentions légales » de l'Insee) |
| `rp-2023/DS_RP_TD_POPULATION_AGESEX_PRINC_2023_CSV_FR.zip` | 73 058 169 | `48e2c39b3fc44b33cd5a72101dd5b2562969c63b4f22e1bda99b150964480fa7` | aucun | 2026-11-27 16:44:58 | idem |
| `drees-apl/apl-medecins-generalistes.xlsx` | 7 340 452 | `21c73deff57dc7a83a3cd6fcfd5b5ceb8c7a40e98590a50b5b1194f2dd4d75a2` | 21/07/2026 16:11:45 GMT | 2026-11-27 16:44:08 | Licence Ouverte v2.0 (Etalab) |
| `drees-apl/apl-chirurgiens-dentistes.xlsx` | 4 908 165 | `4ea8993bdecd3f374956e660b911543d1db7311c89185e3c3c6703100e999d26` | 21/07/2026 16:11:45 GMT | 2026-11-27 20:29:54 | idem |
| `drees-apl/apl-infirmiers.xlsx` | 4 993 560 | `88ccec68ad2785f61540d63cf45e28721ffaef9656b2df48a28cd22fd53a56fd` | 21/07/2026 16:11:45 GMT | 2026-11-27 20:29:55 | idem |
| `drees-apl/apl-kinesitherapeutes.xlsx` | 5 178 955 | `0670e8b29c5fee5fddffaa6b9f53c5d5d9e49e5c7634b2ca423ac9cbbe8bf366` | 21/07/2026 16:11:45 GMT | 2026-11-27 20:29:55 | idem |

- Les dates de téléchargement viennent de l'en-tête `date` gardé dans chaque `<fichier>.headers` (heure de Paris) ; `last_modified` vaut `null` pour les deux fichiers de l'Insee.
- Jeu de la Drees `530_l-accessibilite-potentielle-localisee-apl` : licence lue par l'API le 2026-11-27 à 21:13:45, « Licence Ouverte v2.0 (Etalab) » ; jeu modifié le 2026-07-22 13:25:30 UTC (le « publié le 22/07/2026 » de la mention H225).
- Mouvements du COG 2025, `v_mvt_commune_2025.csv` (déjà là, cadre-de-vie ; recalage de D11) : 2 053 190 octets, sha256 `731fca6b9d330b70d654c3c019f43048df376a90dcb93414641526adc21d8c84`, noté dans `data-raw/v_mvt_commune_2025.csv.info.json` et contrôlé par la même commande (date de téléchargement inconnue : `null`).
- Les sept `.info.json` relus après écriture (adresse, date, Last-Modified, octets, sha256, licence) : égaux au tableau.
- **Adresses écrites en dur, essayées pour de vrai** (21:18:03 → 21:18:37) : dans un dossier vide à part (le vrai `data-raw/` n'est pas touché), la même fonction télécharge les six fichiers depuis ses adresses et retrouve **les six mêmes tailles et sha256** : [captures/T0a-essai-telechargement.txt](captures/T0a-essai-telechargement.txt). Adresses : `https://www.insee.fr/fr/statistiques/fichier/8217525/BPE25.zip`, `https://www.insee.fr/fr/statistiques/fichier/9006235/DS_RP_TD_POPULATION_AGESEX_PRINC_2023_CSV_FR.zip`, et `https://data.drees.solidarites-sante.gouv.fr/api/explore/v2.1/catalog/datasets/530_l-accessibilite-potentielle-localisee-apl/attachments/indicateur_d_apl_aux_{medecins_generalistes,chirurgiens_dentistes,infirmiers,kinesitherapeutes}_xlsx`.

## En-tête de la feuille « APL 2024 » des quatre classeurs, tel que lu (21:14:50)
Script de mesure : [captures/T0a-entetes-apl.py](captures/T0a-entetes-apl.py) ; sortie entière : [captures/T0a-entetes-apl.txt](captures/T0a-entetes-apl.txt) (51 contrôles « ok », 0 échec, au second passage). Chaque classeur a quatre feuilles : « Paramètres », « APL 2022 », « APL 2023 », « APL 2024 ». Dans « APL 2024 » : titre à la ligne 1, « Millésime : 2024 » à la ligne 3, sources, champ, lecture et note aux lignes 4 à 7, **en-tête à la ligne 9, unités à la ligne 10, données de la ligne 11 à la ligne 34 900 : 34 890 lignes**, un code de commune par ligne, sans double, aucune ligne de note après les données. Les titres sont copiés entre guillemets droits, espace finale comprise.

| Classeur | Col. | Titre (ligne 9) | Unité (ligne 10) |
|---|---|---|---|
| généralistes (8 colonnes) | A | `'Code commune INSEE'` | — |
| | B | `'Commune'` | — |
| | C | `'APL aux médecins généralistes'` | En nombre de consultations/visites accessibles par habitant standardisé |
| | D | `'APL aux médecins généralistes de 65 ans ou moins '` (espace finale) | idem |
| | E | `'APL aux médecins généralistes de 62 ans ou moins '` (espace finale) | idem |
| | F | `'APL aux médecins généralistes de 60 ans ou moins '` (espace finale) | idem |
| | G | `'Population standardisée 2022 pour la médecine générale'` | En nombre d'habitants standardisés |
| | H | `'Population totale 2022'` | En nombre d'habitants |
| dentistes (5 colonnes) | A | `'Code commune INSEE'` | — |
| | B | `'Commune'` | — |
| | C | `'APL aux chirurgiens-dentistes'` | En ETP pour 100 000 habitants standardisés |
| | D | `'Population standardisée 2022 pour les chirurgiens-dentistes'` | En nombre d'habitants standardisés |
| | E | `'Population totale 2022'` | En nombre d'habitants |
| infirmiers (5 colonnes) | A | `'Code commune INSEE'` | — |
| | B | `'Commune'` | — |
| | C | `'APL aux infirmières'` | En ETP pour 100 000 habitants standardisés |
| | D | `'Population standardisée 2022 pour les infirmières'` | En nombre d'habitants standardisés |
| | E | `'Population totale 2022'` | En nombre d'habitants |
| kinés (5 colonnes) | A | `'Code commune INSEE'` | — |
| | B | `'Commune'` | — |
| | C | `'APL aux kinésithérapeutes'` | En ETP pour 100 000 habitants standardisés |
| | D | `'Population standardisée 2022 pour les kinésithérapeutes'` | En nombre d'habitants standardisés |
| | E | `'Population totale 2022'` | En nombre d'habitants |

- **Écart au plan** : le plan écrit « … de 65 ans ou moins » *avec une espace finale*, puis « … de 62 ans ou moins » et « … de 60 ans ou moins » sans le dire. Lu : **les trois titres finissent par une espace**. Au premier passage du script (21:14:27), qui attendait les titres 62 et 60 sans espace, ces deux contrôles ont échoué (0 titre exact) ; le script a été corrigé pour les attendre tels que lus. Aucun titre absent ni en double : 8 colonnes, 8 titres distincts. Sans effet sur le calcul : seule la colonne D (65 ans ou moins, D7) est lue, et son titre est celui du plan. **Pour la tâche 0c** : repérer cette colonne par son titre exact, espace finale comprise, ou après avoir retiré les espaces des bords de tous les titres (alors vérifier qu'aucun titre ne devient double).
- Première ligne de données (ligne 11), généralistes : `01001`, « L'Abergement-Clémenciat », `1.9530000000000001`, `1.7889999999999999`, `1.5129999999999999`, `1.2589999999999999`, `864.96699999999998`, `859`. Les nombres sont bien écrits en flottants longs (à lire en `Decimal`, plan). La population totale l'est aussi par endroits : dernière ligne (34 900), Cilaos `97424`, `5214.9999999999918` chez les généralistes, les dentistes et les infirmiers, `5215` chez les kinés.
- Les 34 890 lignes vont de `01001` à `97424` : l'outre-mer est dans le fichier (« France hors Mayotte », ligne 5), à écarter par le code en tâche 0c.
- Champ écrit dans chaque classeur (ligne 5) : dentistes, infirmières et kinésithérapeutes « libéraux âgés de 65 ans ou moins » et salariés en centre de santé, ce que dit H220.

## Les 13 fichiers régionaux — `python3 -I scripts/data/sources.py --services` (21:10:38)
Code de sortie 0, 46 contrôles « ok », 0 échec : pour chacun des 13 fichiers, « adresse, taille, SHA-1 et date égales à celles retenues (/spec) » ; « 13 fichiers, 14451495423 octets au total = 14.45 Go (attendu 14.45) » ; « dates de mise en ligne ['2026-08-18', '2026-08-19'] » ; horaires SNCF et trajets openrouteservice : sha256 égaux (rien téléchargé). La commande a réécrit `data-raw/services-sources.info.json` (date de lecture seule changée), que lit l'extraction.

## Extraction — `scripts/data/vie-locale-extrait.sql` (21:12:24 → 21:17:32, 5 min 08 s)
- DuckDB 2.0.0 du dossier temporaire indiqué par le plan : **présent**, rien téléchargé ni installé. Commande du plan, lancée depuis la racine ; sortie entière : [captures/T0a-extraction.txt](captures/T0a-extraction.txt) (code de sortie 0 ; un avertissement de DuckDB : le réglage `extension_directory` de la commande du plan est « deprecated », sans effet aujourd'hui).
- Place libre relue avant chaque région : de 25,1 à 22,1 Gio (seuil d'arrêt : 6 Gio). Valeur comparée à `df -k data-raw` lancé à la main (leçon du 2026-11-24) : 26 311 752 Kio = 25,1 Gio à 21:09 ; à la fin, 23 162 012 Kio dans `vie-locale-extrait.libre` contre 23 065 268 à la main juste après l'écriture de l'extrait (95 Mo de moins) : même unité, même disque.
- Dossier temporaire et fichier de place libre à lui : `data-raw/vie-locale-extrait.tmp` (vidé et retiré par DuckDB à la fin) et `data-raw/vie-locale-extrait.libre`. Rien d'écrit dans les fichiers de l'extrait des services.

| Région | Début | Fin | Lignes lues | Carreaux (commune, IRIS, carreau) |
|---|---|---|---:|---:|
| 11 | 21:12:24 | 21:12:35 | 1 634 796 | 90 822 |
| 24 | 21:12:35 | 21:12:57 | 2 355 822 | 130 879 |
| 27 | 21:12:57 | 21:13:17 | 2 481 210 | 137 845 |
| 28 | 21:13:17 | 21:13:45 | 3 158 964 | 175 498 |
| 32 | 21:13:45 | 21:14:02 | 2 740 500 | 152 250 |
| 44 | 21:14:02 | 21:14:13 | 2 639 790 | 146 655 |
| 52 | 21:14:13 | 21:14:28 | 3 294 552 | 183 222 |
| 53 | 21:14:28 | 21:14:51 | 3 557 014 | 197 952 |
| 75 | 21:14:51 | 21:15:28 | 6 915 671 | 384 220 |
| 76 | 21:15:28 | 21:15:52 | 5 042 088 | 280 116 |
| 84 | 21:15:52 | 21:16:30 | 5 675 292 | 315 294 |
| 93 | 21:16:30 | 21:16:44 | 2 400 570 | 133 365 |
| 94 | 21:16:44 | 21:16:55 | 264 222 | 14 679 |

La somme des 13 comptes de carreaux fait 2 342 797, le nombre de lignes de l'extrait.

- **Contrôles de l'extraction** (arrêt sinon, tous passés) : 13 régions ; **2 342 797 lignes** ; 34 778 codes de commune (arrondissements compris) ; 0 « plus d'une population » ; 0 « plus d'une ligne par sorte » ; 0 « dans deux régions ».
- Parts par IRIS (information) : 2 271 654 carreaux de commune, 63 459 sur plusieurs IRIS (6 parts au plus), 0 de populations différentes, 0 de durées différentes ; population des parts 62 865 526 (une part par carreau : 55 150 992). **Les mêmes chiffres que l'extrait des services du 2026-11-26.**
- Relecture du fichier écrit : 2 342 797 lignes, 34 778 communes, population 62 865 526.
- Extrait : `data-raw/vie-locale-carreaux.csv.gz`, **95 360 637 octets, sha256 `7b99c61a9c85d27657117d25857f9d522493c87a3b9a0ed5a9bc58d356c4d10c`** (noté dans `CLAUDE.md`). Colonnes : `depcom,iris,idSrc,pop,F303,F307,F315,F312,F305,F313,D307,D302,D270,D276,D266,D267,D272,D274,D269,D271,D268,D273` ; durées telles que publiées (minutes, deux décimales, non arrondies).

## Comparaison avec l'extrait des services, ligne pour ligne (21:17:53)
Script : [captures/T0a-comparer-extraits.py](captures/T0a-comparer-extraits.py) ; sortie : [captures/T0a-comparer-extraits.txt](captures/T0a-comparer-extraits.txt).
- lignes des services : 2 342 797 ; lignes de la vie locale : 2 342 797 ;
- lignes comparées une à une : 2 342 797 ; clé (commune, IRIS, carreau) différente : **0** ; même clé et population différente : **0** ; lignes en plus d'un côté ou de l'autre : 0 / 0 ;
- « RÉSULTAT : même nombre de lignes, même clé et même population, ligne pour ligne ».
- `shasum -a 256 data-raw/services-carreaux.csv.gz` : `5a901bf31caf19035cc0817fd7c244a75f36aab2bef461032a9c9cc4a3605923` avant et après. `scripts/data/services-extrait.sql`, `scripts/data/services.py` et `public/data/services.json` : sha256 identiques avant et après (`97094605…683c`, `3f8069b0…e825`, `d89f174c…73af`), et `git status` ne les liste pas.

## Sortes sans temps (H216)
**Aucune.** Lignes de l'extrait avec un temps, sur 2 342 797, et codes de commune avec au moins un temps, sur 34 778 :

| Sorte | Points (R66) | Lignes avec un temps | Lignes sans | Communes avec un temps | Communes sans |
|---|---:|---:|---:|---:|---:|
| F303 cinéma | culture 30 | 2 342 507 | 290 | 34 772 | 6 |
| F307 bibliothèque | culture 25 | 2 342 780 | 17 | 34 777 | 1 |
| F315 arts du spectacle | culture 20 | 2 342 064 | 733 | 34 770 | 8 |
| F312 exposition et médiation culturelle | culture 15 | 2 342 653 | 144 | 34 774 | 4 |
| F305 conservatoire | culture 5 | 2 342 064 | 733 | 34 770 | 8 |
| F313 espace remarquable et patrimoine | culture 5 | 2 342 109 | 688 | 34 771 | 7 |
| D307 pharmacie | soins 15 | 2 342 725 | 72 | 34 775 | 3 |
| D302 laboratoire | soins 5 | 2 342 064 | 733 | 34 770 | 8 |
| D270 ophtalmologue | soins 5 | 2 342 351 | 446 | 34 771 | 7 |
| D276 gynécologue | soins 5 | 2 342 064 | 733 | 34 770 | 8 |
| D266 cardiologue | soins 5 | 2 342 506 | 291 | 34 772 | 6 |
| D267 dermatologue | soins 3 | 2 342 064 | 733 | 34 770 | 8 |
| D272 pédiatre | soins 3 | 2 342 064 | 733 | 34 770 | 8 |
| D274 radiologue | soins 3 | 2 342 064 | 733 | 34 770 | 8 |
| D269 psychiatre | soins 2 | 2 342 220 | 577 | 34 771 | 7 |
| D271 ORL | soins 2 | 2 342 064 | 733 | 34 770 | 8 |
| D268 gastro-entérologue | soins 1 | 2 342 064 | 733 | 34 770 | 8 |
| D273 pneumologue | soins 1 | 2 342 064 | 733 | 34 770 | 8 |

- **Points des sortes sans temps : culture 0 sur 100 (limite 30) ; temps des soins 0 sur 50 (limite 15).** D6 (« compte par présence dans la commune ») ne s'applique donc à aucune sorte : les deux notes sont entièrement « en temps de voiture ».
- Les lignes sans temps (733 au plus, soit 0,03 %) sont des carreaux d'où la sorte n'est pas joignable par la route ; 2 342 064 est aussi le nombre de lignes avec un temps d'urgences dans l'extrait des services (mesure du 2026-11-26) : probablement les mêmes carreaux (îles sans pont), **non vérifié ici**. Pour ces communes, R66 dit déjà quoi faire (« une sorte sans temps pour cette commune compte 0 ») : c'est le travail de la tâche 0c.

## Ce que cette mesure ne couvre pas
- La justesse des temps eux-mêmes et les notes (tâches 0c et 0d).
- Le contenu de `BPE25.zip` et du fichier du recensement : seules leur taille et leur empreinte sont contrôlées ici (lecture en tâche 0b).
- L'empreinte de l'extrait est celle de ce lancement ; qu'un second lancement redonne le même fichier à l'octet près n'a pas été essayé (« ne pas relancer sans raison »).

## Suite après la tâche 0a (21:18)
- `npm run test:unit` : « Test Files  27 passed (27) » ; « Tests  462 passed (462) » (comme au départ).
- `npm run typecheck` : code de sortie 0, aucune erreur.
