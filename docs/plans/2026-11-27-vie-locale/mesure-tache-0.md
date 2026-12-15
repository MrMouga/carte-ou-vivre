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

# Tâche 0b — commerces, restaurants, services et âge de chaque commune (2026-11-27, 21:25-21:39)

## En bref
- `public/data/vie-locale.json` existe : une ligne pour chacune des **34 746 communes** de la carte, quatre colonnes calculées (commerces, restaurants, services, âge), `culture` et `soins` à `null` partout (tâche 0c), `age_france` 420 (42,0 ans).
- **Tous les contrôles du plan passent à l'identique** : 36 « ok », 0 échec, code de sortie 0 (`python3 -I scripts/data/vie_locale.py`, 21:34:14 → 21:34:43, **29 s**). Les comptes sont ceux de mesures.md, les sept communes d'AC-20 ont leurs valeurs. Aucune condition d'arrêt atteinte.
- **Un écart à mesures.md, expliqué et mesuré, hors des comptes contrôlés** : son tableau « Communes avec au moins un » (commerces, par sorte) comptait les 45 arrondissements de Paris, Lyon et Marseille un par un ; réunis en 3 villes comme le veut R65, chaque sorte perd jusqu'à 42 communes (boulangerie 12 572 au lieu de 12 614). Les notes, elles, sont identiques. Détail plus bas.
- Poids provisoire du fichier (deux colonnes encore vides) : 1 011 044 octets bruts, 177 516 en `gzip -9`, **134 591 en `brotli -q 3`** (la limite de 250 Ko de H224 se contrôle en tâche 0c, sur le fichier complet).

## Ce que les deux fichiers contiennent (lus en continu depuis leur zip, rien d'extrait)
Script : [captures/T0b-entetes.py](captures/T0b-entetes.py) ; sortie : [captures/T0b-entetes.txt](captures/T0b-entetes.txt) (21:35).
- `bpe-2025/BPE25.zip` : un seul fichier, `BPE25.csv`, 1 515 297 314 octets décompressés ; séparateur « ; », champs entre guillemets, fins de ligne `\r\n` ; 95 colonnes ; lues : `DEPCOM`, `DEP`, `TYPEQU`, `TYPERESTO` (et `AN` pour le contrôle). Une colonne qui ne s'applique pas à la sorte vaut `_Z`.
- `rp-2023/DS_RP_TD_POPULATION_AGESEX_PRINC_2023_CSV_FR.zip` : `…_data.csv` (648 520 965 octets décompressés) et `…_metadata.csv` (non lu) ; séparateur « ; », fins de ligne `\n` ; 9 colonnes : `GEO`, `GEO_OBJECT`, `RP_MEASURE`, `AGE`, `SEX`, `FREQ`, `OBS_STATUS`, `TIME_PERIOD`, `OBS_VALUE` ; populations décimales (`76884.58723`). Le fichier porte d'autres mailles que la commune (`AAV2020`, `ARM`…) dont les codes peuvent ressembler à un code de commune : le filtre `GEO_OBJECT` = `COM` est indispensable.

## Sortie de `python3 -I scripts/data/vie_locale.py` (21:34:14 → 21:34:43)
Sortie entière : [captures/T0b-sortie-vie-locale.txt](captures/T0b-sortie-vie-locale.txt). 36 contrôles « ok », 0 « ÉCHEC ».

| Contrôle | Lu | Attendu (plan) |
|---|---|---|
| Empreintes des deux zip | `afb4d8bd…e0c4`, `48e2c39b…0fa7` | les mêmes |
| Communes de la carte | 34 746, codes distincts | 34 746 |
| Population 0 | 55039, 55050, 55139, 55189, 55239, 55307 | ces 6 villages |
| Équipements lus | 2 921 770, année 2025 seule | 2 921 770 (H219) |
| Outre-mer écarté (`DEP` en 97) | 92 615 équipements | — |
| Équipements de métropole hors d'une commune de la carte | 0 (34 744 communes avec au moins un équipement) | 0 |
| Lignes du recensement | 12 781 314 lues ; 34 858 codes de commune ; `RP_MEASURE` : `POP` seule ; aucune autre modalité d'âge que `Y0`…`Y99`, `Y_GE100`, `_T` | — |
| Communes de la carte sans ligne `COM` | 0 | 0 (H218) |
| Σ des populations par âge = ligne `AGE` `_T` | plus grand écart 0,00029 habitant | (contrôle ajouté) |
| Valeur pour chaque commune habitée (4 colonnes) | 34 740 sur 34 740 | toutes |
| Les 6 villages | six `null` chacun | six `null` |
| Valeurs relues dans le fichier écrit = valeurs calculées | oui | oui |
| Retraits (`vie-locale-retraits.csv`) | 0 | 0 (table vide au départ) |

### Comptes, faits sur les valeurs servies (relues dans le fichier)
| Colonne | sans chiffre | à 0 | 1er seuil | 2e seuil | 3e seuil | Attendu |
|---|---:|---:|---:|---:|---:|---|
| commerces (≥ 30, 60, 75) | 6 | 18 526 | 14 419 | 7 041 | 4 490 | identique |
| services (≥ 30, 60, 75) | 6 | 14 882 | 11 895 | 4 687 | 3 107 | identique |
| restaurants (≥ 1, 3, 10) | 6 | — | 14 066 | 5 062 | 1 598 | identique |
| âge, en dixièmes, strictement sous 380, 420, 500 | 6 | — | 1 946 | 10 613 | 29 922 | identique |

`age_france` : **420** (42,0 ans), calculé sur toutes les communes habitées de la carte réunies.

### Valeurs d'AC-20 (quatre colonnes) et témoins de mesures.md
| Commune | Commerces | Restaurants | Services | Âge | |
|---|---:|---:|---:|---:|---|
| Auch (32013) | 100 | 42 | 100 | 45,3 | AC-20, identique |
| Le Havre (76351) | 100 | 255 | 100 | 40,8 | AC-20, identique |
| Les Sables-d'Olonne (85194) | 100 | 129 | 100 | 53,3 | AC-20, identique |
| Mende (48095) | 100 | 22 | 100 | 42,2 | AC-20, identique |
| Chamonix-Mont-Blanc (74056) | 85 | 104 | 100 | 45,0 | AC-20, identique |
| Saint-Véran (05157) | 30 | 9 | 20 | 51,1 | AC-20, identique |
| Bordeaux (33063) | 100 | 953 | 100 | 37,8 | AC-20, identique |
| Paris (75056) | 100 | 12 553 | 100 | 40,6 | information : mesures.md dit 12 553 et 40,6 |
| Lyon (69123) | 100 | 1 854 | 100 | 37,5 | information : mesures.md dit 37,5 |
| Marseille (13055) | 100 | 1 670 | 100 | 40,6 | information : 40,6 |
| Toulouse (31555) | 100 | 992 | 100 | 36,2 | information : 36,2 |
| Nantes (44109) | 100 | 553 | 100 | 36,9 | information : 36,9 |
| Rennes (35238) | 100 | 407 | 100 | 36,3 | information : 36,3 |
| La Rochelle (17300) | 100 | 225 | 100 | 43,4 | information : 43,4 |

Déciles de l'âge servi : 39,0 ; 40,7 ; 41,9 ; 43,0 ; 44,1 ; 45,3 ; 46,7 ; 48,5 ; 51,2 (ceux de mesures.md) ; commune la plus jeune 28,3 ans, la plus âgée 73,6 ans.

## L'écart avec le tableau par sorte de mesures.md : les arrondissements (21:33)
Le script affiche, pour information, le nombre de communes habitées qui ont au moins un équipement de chaque sorte. Pour les commerces, ces nombres sont **plus petits que ceux de mesures.md** (« Communes avec au moins un »). Mesure faite avec la fonction de lecture du vrai calcul, des deux façons : [captures/T0b-sortes-arrondissements.py](captures/T0b-sortes-arrondissements.py), sortie [captures/T0b-sortes-arrondissements.txt](captures/T0b-sortes-arrondissements.txt).

| Code | mesures.md | Arrondissements comptés un par un | Réunis en 3 villes (R65) | Arrondissements qui en ont |
|---|---:|---:|---:|---:|
| B207 boulangerie | 12 614 | 12 614 | 12 572 | 45 |
| B202 épicerie | 7 793 | 7 793 | 7 751 | 45 |
| B201 supérette | 2 579 | 2 579 | 2 537 | 45 |
| B204 boucherie | 6 877 | 6 877 | 6 835 | 45 |
| B209 boissons | 3 622 | 3 622 | 3 582 | 43 |
| B208 primeur | 2 824 | 2 824 | 2 782 | 45 |
| B210 autres alimentaires | 4 089 | 4 089 | 4 047 | 45 |
| B206 poissonnerie | 1 269 | 1 269 | 1 236 | 36 |

- **Résultat** : les huit nombres de mesures.md sont exactement ceux des arrondissements comptés un par un ; réunis, on perd « arrondissements qui en ont − 3 » communes. Ce tableau de mesures.md venait de la liste des 235 sortes donnée à Vincent, comptée par code de commune tel que publié. Ce n'est pas une erreur de règle : les notes (comptes à 0, 30, 60, 75), elles, étaient déjà comptées avec les villes réunies, et sont identiques.
- « Épicerie ou supérette » : mesures.md disait « environ 8 500 » ; mesuré : 8 739 arrondissements à part, **8 697** réunis (communes avec B201 ou B202).
- Services de proximité, communes habitées avec au moins un (mesures.md n'a pas ce tableau) : poste 13 772 ; coiffeur 15 969 ; banque 4 380 ; fleuriste 6 686 ; quincaillerie 2 909 ; presse 2 921 ; librairie 1 714 ; pressing 3 081 ; optique 4 244.

## Le fichier servi, relu par la fonction de la page (21:34:48)
Script : [captures/T0b-relire-fichier-servi.mjs](captures/T0b-relire-fichier-servi.mjs) ; sortie : [captures/T0b-relire-fichier-servi.txt](captures/T0b-relire-fichier-servi.txt). `lireVieLocale` (`src/domain/vieLocale.ts`) lit `public/data/vie-locale.json` sans erreur : clés `codes, commerces, restaurants, services, culture, soins, age, age_france` ; 34 746 communes lues, toutes celles de la carte présentes ; `age_france` 420 ; Auch `{"commerces":100,"restaurants":42,"services":100,"culture":null,"soins":null,"age":453}` ; Saint-Véran `{"commerces":30,"restaurants":9,"services":20,"culture":null,"soins":null,"age":511}` ; Beaumont-en-Verdunois (55039, sans habitant) : six `null`.

## Poids provisoire (culture et soins à `null`)
| Mesure | Octets |
|---|---:|
| brut | 1 011 044 |
| `gzip -9` | 177 516 (177 500 par le `gzip` de Python, sans nom de fichier dans l'en-tête) |
| `/opt/homebrew/bin/brotli -q 3` | 134 591 |

sha256 du fichier écrit : `f62b381604d927b8b62b4b9c001c17680baa4acd4d43f34b4bba6f7730a87d56` (deux lancements, 21:31 et 21:34 : même empreinte). Les deux colonnes de la tâche 0c s'y ajouteront (estimation de H224 : environ 210 Ko, limite 250 Ko).

## Fichiers qui ne devaient pas changer (21:35)
`git diff --quiet public/data/services.json scripts/data/services.py scripts/data/services-extrait.sql` : code 0 ; sha256 `d89f174c…73af`, `3f8069b0…e825`, `97094605…683c`, ceux de la tâche 0a ; `data-raw/services-carreaux.csv.gz` : `5a901bf3…5923`.

## Ce que cette mesure ne couvre pas
- La **justesse** des équipements eux-mêmes (une boulangerie fermée, un commerce d'un hameau compté dans une commune étendue) : c'est le tableau de crédibilité de la tâche 0d, jugé par Vincent.
- Culture et soins (tâche 0c), et le poids du fichier complet.
- La page ne lit pas encore ce fichier (tâche 2) : rien n'a été regardé dans le navigateur.
- Un équipement dont le département ne commence pas par 97 mais hors de la carte arrêterait le script : il n'y en a aucun aujourd'hui, la branche n'est exercée que par un test.

## Suite après la tâche 0b (21:35)
- `npm run test:unit` (21:34:49) : « Test Files  29 passed (29) » ; « Tests  475 passed (475) » (462 au départ, 13 nouveaux).
- `npm run typecheck` : code de sortie 0, aucune erreur.

# Tâche 0c — culture et soins, et le fichier final (2026-11-27, 21:48-22:18)

## En bref
- `public/data/vie-locale.json` est complet : six valeurs pour chacune des **34 746 communes**. Culture : 34 736 communes avec une note, 10 sans (les 6 villages sans habitant et 4 communes habitées). Soins : 34 733 avec une note, 13 sans (les 6 villages et 7 communes habitées).
- `python3 -I scripts/data/vie_locale.py` (22:12:53 → 22:14:08, **75 s**, dernier lancement, après la dernière modification du script) : **78 contrôles « ok », 0 échec, code de sortie 0**. Sortie entière : [captures/T0c-sortie-vie-locale.txt](captures/T0c-sortie-vie-locale.txt).
- **Aucune condition d'arrêt atteinte** : valeurs d'AC-20 identiques ; les 14 rangs « tous âges » à 0,04 au plus de mesures.md (limite 0,1) ; poids **206 715 octets en `brotli -q 3`** (limite 250 000) ; 4 communes habitées sans note de culture et 7 sans note de soins (limite 50 chacune).
- Les quatre colonnes de la tâche 0b **n'ont pas changé d'une valeur** (0 différence sur 34 746 pour chacune, [captures/T0c-comparer-colonnes.txt](captures/T0c-comparer-colonnes.txt)).
- **Un écart au plan, expliqué** : le plan attendait que la note de culture des 7 communes connues soit « au moins égale à leur note présence seule (un temps ne peut que l'augmenter) ». C'est faux pour **Bordeaux : 99, pour une présence seule de 100**. Son conservatoire est dans la commune, mais à 11 min pour la moitié des habitants : au-delà de 10 min, R66 ne lui laisse que 75 % de ses 5 points (−1,25 → 98,75 → 99). Les six autres communes sont au-dessus ou à égalité. Détail plus bas.
- **À regarder à la démo** : la culture filtre peu. 99 % des communes ont au moins 30 (« Limitée » : 34 537 sur 34 746), 83 % au moins 60 (« Satisfaisante » : 28 787), 48 % au moins 75 (« Diversifiée » : 16 530) ; pour les commerces, c'est 41 %, 20 % et 13 %. En voiture, presque tout le monde a une bibliothèque et un cinéma à moins de 30 min.

## Sources lues et lecture
- Les huit fichiers sont ceux de la tâche 0a, à l'octet près (sha256 contrôlés en tête du script, arrêt sinon) : les deux zip de l'Insee, l'extrait `vie-locale-carreaux.csv.gz` (`7b99c61a…4d10c`), les quatre classeurs de la Drees, `v_mvt_commune_2025.csv` (`731fca6b…8c84`).
- **Extrait des temps** : 2 342 797 lignes (attendu). Lignes avec un temps, par sorte : cinéma 2 342 507 ; bibliothèque 2 342 780 ; spectacle 2 342 064 ; exposition 2 342 653 ; conservatoire 2 342 064 ; patrimoine 2 342 109 ; pharmacie 2 342 725 ; laboratoire 2 342 064 ; ophtalmologue 2 342 351 ; gynécologue 2 342 064 ; cardiologue 2 342 506 ; dermatologue 2 342 064 ; pédiatre 2 342 064 ; radiologue 2 342 064 ; psychiatre 2 342 220 ; ORL 2 342 064 ; gastro-entérologue 2 342 064 ; pneumologue 2 342 064 : **les nombres de la tâche 0a**. Aucune sorte « sans temps » (contrôle avec arrêt) : **rien n'est compté par présence**, les deux notes sont entièrement en temps de voiture. La règle de D6 (présence) reste dans le code et n'est exercée que par les tests (fixture d'AC-12).
- 34 736 communes de la carte ont au moins une ligne dans l'extrait ; sans aucune ligne : les 6 villages sans habitant, et Suzan (09304), Villefranche-le-Château (26375), Île-de-Sein (29083), Île-Molène (29084), les mêmes que pour les services. Toutes les communes de l'extrait sont sur la carte (contrôle).
- **Le temps d'une commune** suit le code des services : `mediane`, `arrondi`, `plus_petit`, `fixe`, `code_carte` importés de `services.py`, rien d'autre ; `vie_locale.py` a sa propre lecture de l'extrait (une ligne = une part de population, parts par IRIS additionnées) et son propre `check`. `services.py` n'est pas touché.
- **Classeurs de la Drees**, feuille « APL 2024 » (sonde : [captures/T0c-sonde-apl.py](captures/T0c-sonde-apl.py), sortie [captures/T0c-sonde-apl.txt](captures/T0c-sonde-apl.txt)) : 34 890 lignes chacun, 112 d'outre-mer écartées, **34 778 lignes de métropole = 34 733 communes de la carte + 45 arrondissements** ; aucune ligne de Paris, Lyon ou Marseille entière ; aucun code de métropole hors carte ; **aucune valeur vide, aucune valeur non numérique** dans les colonnes lues. Colonnes repérées par leur titre, espaces de bord retirées : « APL aux médecins généralistes de 65 ans ou moins » (contrôlé : c'est bien elle qui est lue), « APL aux chirurgiens-dentistes », « APL aux infirmières », « APL aux kinésithérapeutes », « Population standardisée 2022 pour … », « Population totale 2022 ». Le lecteur de `.xlsx` ne garde pas les numéros de ligne : l'en-tête est trouvé par la cellule « Code commune INSEE » (8e ligne lue chez les généralistes, 9e ailleurs), la ligne d'unités n'a pas de code.
- **Communes de la carte absentes des quatre classeurs** : les 6 villages sans habitant (non lus, R66) et les 4 communes du Cantal de H220. Recalage (D11), contrôlé avec arrêt pour chaque profession : `{15031, 15035, 15047, 15171} → 15141`, par les mouvements de type 21 de `v_mvt_commune_2025.csv`, et elles seules. Population totale classée (métropole, quatre classeurs) : 65 846 255.

## La fonction de rang, prouvée sur le vrai fichier (H217)
Appliquée à la colonne « APL aux médecins généralistes » (tous âges), elle rend les 14 rangs de mesures.md ; contrôle avec arrêt à 0,1 près.

| Commune | Rang calculé | mesures.md | APL |
|---|---:|---:|---:|
| Chamonix-Mont-Blanc (74056) | 97,21 | 97,2 | 6,27 |
| Bordeaux (33063) | 96,79 | 96,8 | 6,25 |
| La Rochelle (17300) | 94,56 | 94,6 | 5,80 |
| Paris (75056) | 89,54 | 89,5 | 5,50 |
| Marseille (13055) | 86,09 | 86,1 | 5,20 |
| Nantes (44109) | 76,06 | 76,1 | 4,69 |
| Lyon (69123) | 74,02 | 74,0 | 4,60 |
| Toulouse (31555) | 69,86 | 69,9 | 4,41 |
| Les Sables-d'Olonne (85194) | 66,01 | 66,0 | 4,21 |
| Le Havre (76351) | 51,97 | 52,0 | 3,71 |
| Auch (32013) | 48,50 | 48,5 | 3,57 |
| Mende (48095) | 30,61 | 30,6 | 2,96 |
| Tende (06163) | 14,49 | 14,5 | 2,35 |
| Saint-Véran (05157) | 3,36 | 3,4 | 1,58 |

Plus grand écart : 0,04. Chaque rang, arrondi à une décimale, est celui de mesures.md ; les 14 APL aussi.

### Rangs servant à la note (information) : généralistes de 65 ans ou moins, dentistes, infirmiers, kinés
| Commune | Généralistes ≤ 65 ans (APL) | Dentistes | Infirmiers | Kinés |
|---|---:|---:|---:|---:|
| Chamonix-Mont-Blanc | 96,6 (5,64) | 77,4 | 33,0 | 88,4 |
| Bordeaux | 97,2 (5,72) | 88,7 | 84,4 | 90,0 |
| La Rochelle | 94,6 (5,32) | 75,3 | 50,9 | 88,2 |
| Paris | 85,3 (4,57) | 95,3 | 25,6 | 65,9 |
| Marseille | 78,7 (4,32) | 91,7 | 98,0 | 96,0 |
| Nantes | 81,6 (4,38) | 68,3 | 13,5 | 77,9 |
| Lyon | 75,1 (4,16) | 84,7 | 64,5 | 85,1 |
| Toulouse | 65,7 (3,72) | 85,7 | 74,4 | 88,5 |
| Les Sables-d'Olonne | 74,4 (4,12) | 73,8 | 35,5 | 73,9 |
| Le Havre | 45,2 (3,04) | 66,4 | 76,3 | 57,9 |
| Auch | 29,6 (2,52) | 79,6 | 70,4 | 52,1 |
| Mende | 35,7 (2,71) | 67,0 | 86,6 | 92,1 |
| Tende | 24,5 (2,35) | 3,6 | 8,6 | 9,4 |
| Saint-Véran | 6,9 (1,58) | 7,0 | 2,0 | 12,1 |

À savoir pour la démo : chez les généralistes de 65 ans ou moins, Auch passe du rang 48,5 (tous âges) à 29,6 (une part de ses médecins a plus de 65 ans) ; Paris et Nantes ont un rang bas chez les infirmiers (25,6 et 13,5).

## Les six valeurs des 7 communes connues (relues dans le fichier servi)
Relues par `lireVieLocale`, la fonction de la page : [captures/T0c-relire-fichier-servi.txt](captures/T0c-relire-fichier-servi.txt) (script `T0c-relire-fichier-servi.mjs`, 22:09:46).

| Commune | Commerces | Restaurants | Services | Culture | Soins (APL + temps) | Âge |
|---|---:|---:|---:|---:|---:|---:|
| Auch (32013) | 100 | 42 | 100 | 95 | 75 (25,01 + 49,80) | 45,3 |
| Le Havre (76351) | 100 | 255 | 100 | 100 | 78 (28,47 + 50,00) | 40,8 |
| Les Sables-d'Olonne (85194) | 100 | 129 | 100 | 83 | 83 (33,22 + 50,00) | 53,3 |
| Mende (48095) | 100 | 22 | 100 | 95 | 77 (28,90 + 48,20) | 42,2 |
| Chamonix-Mont-Blanc (74056) | 85 | 104 | 100 | 80 | 85 (39,62 + 45,40) | 45,0 |
| Saint-Véran (05157) | 30 | 9 | 20 | 45 | 18 (3,22 + 15,00) | 51,1 |
| Bordeaux (33063) | 100 | 953 | 100 | 99 | 96 (46,11 + 50,00) | 37,8 |

Témoins (information) : Paris culture 100, soins 87 ; Lyon 100, 88 ; Marseille 100, 93 ; Toulouse 99, 87 ; Nantes 99, 82 ; Rennes 99, 87 ; La Rochelle 100, 91 ; Tende 45, 23.

Un calcul refait à la main, Saint-Véran : APL 25 × 6,9 % + 10 × 7,0 % + 10 × 2,0 % + 5 × 12,1 % = 3,2 ; temps : pharmacie à 17 min (40 % de 15 = 6), ophtalmologue 55, gynécologue 56, cardiologue 57 (40 % de 5 = 2 chacun), radiologue 60 (1,2), psychiatre 50 (0,8), ORL 57 (0,8), gastro-entérologue 63 (0,2), laboratoire 56, dermatologue 89, pédiatre 90, pneumologue 139 (0) = 15,0 ; total 18,2 → 18.

### AC-20
Quatre colonnes des 7 communes : identiques (tableau ci-dessus). Les 6 villages détruits de la Meuse : six `null` chacun. **Les 4 communes du Cantal ont une note de soins** : Celles (15031) 59, Chalinargues (15035) 55, Chavagnac (15047) 51, Sainte-Anastasie (15171) 54 (la commune dont elles sont issues, 15141, Neussargues-Moissac sur la carte : 62 ; même rang d'APL pour les cinq, temps de voiture propres à chacune). Âge sous 38, 42, 50 ans : 1 946, 10 613, 29 922. `age_france` 420.

## Culture des 7 communes connues, face à leur note « présence seule »
| Commune | Culture (temps) | Présence seule, recalculée | mesures.md | Temps arrondis : cinéma, bibliothèque, spectacle, exposition, conservatoire, patrimoine |
|---|---:|---:|---:|---|
| Le Havre | 100 | 100 | 100 | 5, 2, 5, 4, 7, 8 |
| **Bordeaux** | **99** | 100 | 100 | 4, 3, 4, 5, **11**, 6 |
| Auch | 95 | 95 | 95 | 4, 4, 3, 4, 56, 4 |
| Mende | 95 | 95 | 95 | 3, 4, 2, 3, 2, 73 |
| Les Sables-d'Olonne | 83 | 75 | 75 | 7, 3, 31, 5, 5, 28 |
| Chamonix-Mont-Blanc | 80 | 70 | 70 | 4, 3, 29, 5, 57, 57 |
| Saint-Véran | 45 | 25 | 25 | 34, 1, 95, 18, 57, 44 |

- La présence seule recalculée par le script (base des équipements, comme en tâche 0b) est **celle de mesures.md pour les 7 communes** : contrôle avec arrêt.
- **Bordeaux, 99 sous son plancher de 100** : au premier lancement (22:00:42), le contrôle du plan, écrit tel quel (`culture ≥ présence seule`), a arrêté le script sur Bordeaux. Explication, lue dans la sortie : le conservatoire est dans la commune, mais le temps que la moitié des habitants ne dépasse pas est de 11 min ; R66 applique le coefficient au temps (≤ 10 min 100 %, ≤ 20 min 75 %) : 5 × 75 % = 3,75 au lieu de 5. La phrase du plan « un temps ne peut que l'augmenter » suppose qu'un équipement de la commune est à moins de 10 min de la moitié de ses habitants. Le plan prévoyait le cas (« sinon écart expliqué ») et ne le range pas dans ses conditions d'arrêt : le contrôle est devenu « présence seule recalculée = mesures.md, et une note sous ce plancher est expliquée par une sorte présente à plus de 10 min, nommée ». Aucune valeur n'a été changée à la main, R66 est appliquée telle qu'écrite. Leçon : `docs/solutions/2026-11-27-note-en-temps-peut-etre-sous-la-presence-seule.md`.
- Toulouse, Nantes et Rennes sont aussi à 99 : probablement le même effet, **non vérifié** sorte par sorte.

## Comptes de culture et de soins, sur les valeurs servies
| Colonne | Sans chiffre | À 0 | ≥ 30 | ≥ 60 | ≥ 75 | Déciles des communes | De … à … |
|---|---:|---:|---:|---:|---:|---|---|
| culture | 10 | 9 | 34 537 | 28 787 | 16 530 | 54 ; 61 ; 65 ; 70 ; 74 ; 78 ; 80 ; 84 ; 91 | 0 à 100 |
| soins | 13 | 0 | 33 472 | 12 717 | 4 140 | 37 ; 42 ; 46 ; 50 ; 54 ; 58 ; 63 ; 68 ; 76 | 3 à 100 |

- Moitiés de la note de soins (contrôle avec arrêt, 34 733 communes) : part d'APL de 0,00 à 49,94 sur 50 ; part de temps de 3,40 à 50,00 sur 50.
- **Communes habitées sans note de culture (4)** : Suzan, Villefranche-le-Château, Île-de-Sein, Île-Molène (aucune ligne dans le fichier de l'Insee).
- **Communes habitées sans note de soins (7)** : les quatre mêmes, plus Île-d'Aix (17004), Île-de-Batz (29082) et Hœdic (56085) : aucune des 12 sortes de soins n'y a de temps (vérifié dans l'extrait : Île-d'Aix n'a qu'un temps d'exposition, Île-de-Batz une bibliothèque et un patrimoine). D2 les laisse passer un filtre de soins ; la fiche dira « pas de chiffre ».
- Culture à 0 (9 communes, toutes en Corse) : Pastricciola, Rezza, Centuri, Ersa, Matra, Morsiglia, Pino, Tomino, Zalana. Soins les plus bas : Manso 3, Saint-Dizier-en-Diois 4, Guagno 5, Pastricciola 5, Valdrôme 6.
- Pour comparer : la présence seule de mesures.md donnait 2 443 communes à 30 ou plus en culture ; en temps de voiture, 34 537.

## Poids du fichier final
| Mesure | Octets | Tâche 0b (deux colonnes vides) |
|---|---:|---:|
| brut | 872 529 | 1 011 044 |
| `gzip -9` | 242 844 | 177 516 |
| `/opt/homebrew/bin/brotli -q 3` | **206 715** | 134 591 |

Limite de H224 : 250 000 octets en `brotli -q 3` (contrôle avec arrêt dans le script ; mesuré aussi à la main, mêmes trois nombres). L'estimation de la relecture du plan était « environ 210 Ko ». Le fichier brut est plus petit qu'en tâche 0b : `null` s'écrit en quatre caractères, une note en deux. sha256 du fichier écrit : `b9c78f327f33b9b8f3286f05953713c8aa0813f326b1f18e32823b50af848924` (trois lancements, 22:05, 22:06 et 22:12 : même empreinte).

## Les quatre colonnes de la tâche 0b n'ont pas changé (22:14)
Script : [captures/T0c-comparer-colonnes.py](captures/T0c-comparer-colonnes.py) ; sortie : [captures/T0c-comparer-colonnes.txt](captures/T0c-comparer-colonnes.txt). Fichier du commit `946e526` contre le fichier d'aujourd'hui : `codes`, `commerces`, `restaurants`, `services`, `age` : 34 746 valeurs, **0 différence** chacune ; `age_france` 420 des deux côtés ; `culture` : 0 valeur avant, 34 736 après ; `soins` : 0 avant, 34 733 après. Les contrôles de la tâche 0b (comptes, AC-20) passent toujours dans la même sortie.

## Fichiers qui ne devaient pas changer (22:14)
`git diff --quiet public/data/services.json scripts/data/services.py scripts/data/services-extrait.sql` : code 0 (22:14) ; sha256 `d89f174c…73af`, `3f8069b0…e825`, `97094605…683c` (22:06), ceux des tâches 0a et 0b ; `data-raw/services-carreaux.csv.gz` : `5a901bf3…5923`.

## Ce que cette mesure ne couvre pas
- La **justesse** des notes sur le terrain (un cinéma fermé, un spécialiste qui ne prend plus de patients, un temps de voiture irréaliste) : tableau de crédibilité de la tâche 0d, jugé par Vincent.
- Si les seuils 30 / 60 / 75 sont les bons pour la culture, qui filtre peu : question de produit, à la démo.
- La règle « sorte sans temps comptée par présence » n'est exercée que par les tests : aucune sorte n'est dans ce cas sur les vraies données.
- Une valeur vide dans un classeur de la Drees, une ligne de ville entière, un arrondissement sans valeur : prévus dans le code, exercés par les tests pour la valeur vide seulement ; aucun cas dans les vrais fichiers.
- La page ne lit pas encore ce fichier (tâche 2) : rien n'a été regardé dans le navigateur.

## Suite après la tâche 0c (22:14)
- `npm run test:unit` (22:14:18, après la dernière modification du script) : « Test Files  29 passed (29) » ; « Tests  484 passed (484) » (475 au départ, 9 nouveaux, aucun retiré).
- `npm run typecheck` : `tsc --noEmit -p .`, code de sortie 0, aucune erreur.
- Suite, tâche 0d : plus bas, « Tâche 0d — le tableau de crédibilité ».
- Tests rouges avant le code : « Tests  8 failed | 9 passed (17) » ([captures/T0c-tests-rouges-avant-le-code.txt](captures/T0c-tests-rouges-avant-le-code.txt)). Deux fautes volontaires (arrondi remplacé par une troncature ; égalités d'APL comptées l'une pour l'autre), remises ensuite : « Tests  4 failed | 14 passed (18) », dont AC-12 (82 au lieu de 83) et AC-13 ([captures/T0c-fautes-volontaires.txt](captures/T0c-fautes-volontaires.txt)).

# Tâche 0d — le tableau de crédibilité (2026-11-27, 22:29 → 23:52)

## En bref
- Le tableau : [credibilite-vie-locale.md](credibilite-vie-locale.md). **2 des 7 communes connues ont une valeur de l'autre côté d'une pastille d'après une autre source** (Mende, soins 77 / IGN 74 ; Saint-Véran, restaurants 9 / OpenStreetMap 11) : la condition d'arrêt de H227 est atteinte, comptée à la lettre. Retour à Vincent avant la tâche 1.
- Rien n'a changé dans `public/data/`, `scripts/data/`, `src/`, `tests/` ni la spec (`git diff --quiet HEAD -- public/data scripts/data src tests docs/specs` : code 0, 23:51) ; `scripts/data/vie-locale-retraits.csv` n'a toujours que sa ligne de titres.

## Ce qui a été mesuré, et par qui
Le premier constructeur (22:29 → 23:30, coupé par la limite d'usage) a écrit tous les scripts et fait les mesures ; le second (23:42 → 23:52) les a relues, complétées et mises en tableau.

| Mesure | Heure | Résultat | Fichier |
|---|---|---|---|
| Recalcul par sorte de 51 communes (7 connues, 10 premières, 10 moins peuplées, 18 petites, 6 villages à 100) | 22:31 | 0 écart avec le fichier servi sur 34 746 communes et 5 colonnes | [T0d-detail.txt](captures/T0d-detail.txt) |
| Les listes, par `evaluer` de `src/domain/score.ts` chargé par Vite, sur les vrais fichiers | 22:49 | 665 communes passent les quatre lignes (642 classées au prix de départ) ; aucune sous 1 000 habitants | [T0d-listes.txt](captures/T0d-listes.txt) |
| Culture et soins refaits avec l'itinéraire IGN (GET `data.geopf.fr/navigation/itineraire`) | 22:32 → 22:40 | 1 780 demandes, 48 en erreur ; culture : 7 communes « autre côté » sur 51 ; soins : 6 sur 51 | [T0d-ign.txt](captures/T0d-ign.txt) |
| Écart d'ensemble site / IGN | 22:48 | 901 temps : IGN plus long 625 fois, égal 102, plus court 174 ; rapport médian 1,17 ; note de culture refaite plus basse 27 fois sur 51 (médiane − 1, pire − 25) ; soins 32 sur 50 (médiane − 2, pire − 9) | [T0d-ecart-ign.txt](captures/T0d-ecart-ign.txt) |
| Commerces, services, restaurants dans OpenStreetMap (GET `overpass-api.de`, ce serveur seul) | 22:33 → 23:30, Krautwiller redemandé à 23:46 | 51 communes ; « autre côté » : commerces 12, services 9, restaurants 9 | [T0d-osm.txt](captures/T0d-osm.txt), [T0d-osm-reprise.txt](captures/T0d-osm-reprise.txt) |
| Annuaire des entreprises (GET `recherche-entreprises.api.gouv.fr/search`), pour chaque sorte que le site compte et qu'OpenStreetMap n'a pas | 22:45 (9 demandes à la main), 23:44 → 23:45 (toutes, puis 6 de contrôle) | 28 communes interrogées ; la présence est confirmée partout sauf : Curel (boulangerie), Champniers (boucherie), Le Mont-Saint-Michel (épicerie), Germ (presse) et les 4 communes de Corse, où l'annuaire répond 0 à tout (contrôle : 0 restaurant à Cargèse, qui en a 15) | [T0d-entreprises-osm.txt](captures/T0d-entreprises-osm.txt), [T0d-entreprises-controle.txt](captures/T0d-entreprises-controle.txt), [T0d-entreprises.txt](captures/T0d-entreprises.txt) |
| Âge d'après la fiche Insee de la commune (GET `insee.fr/fr/statistiques/2011101?geo=COM-<code>`) | 22:37 | 13 communes : les 13 âges dans les bornes sûres ; 5 communes avec un seuil non tranché ; aucun « autre côté » | [T0d-insee-age.txt](captures/T0d-insee-age.txt) |
| Praticiens installés dans la commune (base des équipements) | 22:39 | 51 communes | [T0d-professions.txt](captures/T0d-professions.txt) |
| Le coiffeur (A501) dans les villages | 22:45 | 2 917 villages de moins de 500 habitants en ont un ; 657 passent 30 grâce à lui | [T0d-coiffeurs.txt](captures/T0d-coiffeurs.txt) |
| Annuaire santé de l'Assurance maladie | 23:43 | **non lu** : `annuairesante.ameli.fr` rend une page vide (« Chargement… ») sans navigateur | — |
| Page « Restaurants » du site de Saint-Véran | 23:44 | 4 restaurants listés | lien dans le tableau |

## Ce que cette mesure ne couvre pas
Voir la section du même nom dans [credibilite-vie-locale.md](credibilite-vie-locale.md). Surtout : aucune des autres sources ne prouve une absence ; l'âge et les commerces sont recoupés par des sources qui viennent du même recensement et du même répertoire que le site.

## Suite après la tâche 0d (23:51)
- `npm run test:unit` (23:51:23) : « Test Files  29 passed (29) » ; « Tests  484 passed (484) » (aucun test ajouté ni retiré : la tâche n'a aucun critère).
- `npm run typecheck` : `tsc --noEmit -p .`, aucune erreur.

# Tâche 1 — le filtre de la page sur les vrais fichiers (2026-11-28, 00:17)

## En bref
Le filtre écrit en tâche 1 (`raisonVie` de `src/domain/vieLocale.ts`, appelé par `evaluer`) a été lancé sur les deux fichiers servis, `public/data/communes.json` et `public/data/vie-locale.json`, prix sur « Sans limite ». Il retrouve les comptes et les valeurs d'AC-20, écrits dans le test avant de le lancer (aucune valeur relevée sur la sortie du code). Rien n'a changé dans `public/data/` ni `scripts/data/`.

| Mesure, par `evaluer` | Attendu (AC-20, details.md) | Trouvé |
|---|---|---|
| Communes qui ont un âge et passent « 38 ans », « 42 ans », « 50 ans » (strictement sous le plafond, en dixièmes) | 1 946, 10 613, 29 922 | 1 946, 10 613, 29 922 |
| « Diversifiée » pour les commerces : Auch et Mende gardées ; Saint-Véran (30) écartée | raison « Commerces 30 : sous ton niveau « Diversifiée » (75) » | la même ; « Limitée » la garde (30, égal au niveau) |
| « 10 » restaurants : Chamonix-Mont-Blanc (104) gardée, Saint-Véran (9) écartée | « Restaurants 9 : sous ton minimum de 10 » | la même |
| « 42 ans » : Bordeaux (37,8) et Le Havre (40,8) gardées ; Auch (45,3), Mende (42,2), Les Sables-d'Olonne (53,3) écartées | « Âge moyen 45,3 ans : au-dessus de ton plafond de 42 ans », etc. | les mêmes |
| Les 6 villages détruits de la Meuse (population 0) avec deux lignes cochées | jamais de passage, « commune sans habitant » ; fiche : six « pas de chiffre » | conforme |
| Lignes de la fiche d'Auch | « Commerces : offre diversifiée (100) », « Restaurants : 42 », « Services de proximité : offre diversifiée (100) », « Âge moyen : 45,3 ans (France : 42,0) » | les mêmes |

Test : `src/domain/vieLocale.test.ts`, « R68 (vraies données) — le filtre sur les fichiers servis » (4 tests) ; sortie nommée : [captures/T1-tests-domaine.txt](captures/T1-tests-domaine.txt).

## Ce que cette mesure ne couvre pas
La page elle-même : elle ne charge pas encore le fichier (tâche 2) et n'affiche ni les lignes ni le bloc de la fiche (tâches 3 à 5). Ces valeurs dépendent des valeurs servies : un retrait décidé à la démo sur Saint-Véran, Auch ou Mende changerait ces attendus en même temps que ceux d'AC-20.

## Reprise du 2026-12-01 (20:16) — la mesure relancée
Le premier constructeur a été coupé le 2026-11-28 avant son rapport : la mesure ci-dessus datait d'avant la reprise. Relancée telle quelle par le constructeur qui a repris la tâche, sans changer ni le code du filtre ni les valeurs attendues :
- mêmes 4 tests sur les vrais fichiers, verts (20:16:32) : les six lignes du tableau sont retrouvées à l'identique ; sortie réécrite dans [captures/T1-tests-domaine.txt](captures/T1-tests-domaine.txt) (« Test Files  3 passed (3) », « Tests  101 passed (101) ») ;
- contre-épreuve (20:15:53) : sept lignes du code faussées exprès (la comparaison : âge « inférieur ou égal » et note « strictement supérieure » ; population 0 ignorée, libellés décalés d'un cran, « aucun recensé » retiré, dernière entrée de l'adresse gardée au lieu de la première, résumé qui ne compte pas les lignes, raisons placées avant la mairie) font tomber 19 des 101 tests, dont 3 des 4 tests sur les vrais fichiers (les comptes d'âge, Saint-Véran à 30, les villages sans habitant) ; sortie : [captures/T1-contre-epreuve-rouge.txt](captures/T1-contre-epreuve-rouge.txt). Les sept lignes ont été remises (`git diff --stat` des sources identique à celui d'avant), puis les tests relancés verts.
- `public/data/` et `scripts/data/` : aucun fichier changé (`git status`).

# Tâche 2 — le fichier lu par la vraie page (2026-12-01, 22:24 à 22:27)

## En bref
La page charge maintenant `public/data/vie-locale.json`. Mesuré sur la version construite (`npm run build`, servie par `npx vite preview --port 4180`), vraies données, dans un Chromium piloté par [captures/T2-preuve.mjs](captures/T2-preuve.mjs), en bureau (1 440 × 900) puis à 390 × 844 au toucher ; sortie : [captures/T2-preuve.txt](captures/T2-preuve.txt) (37 vérifications, toutes « ok », les mêmes aux deux largeurs).

| Mesure dans la page | Attendu | Trouvé |
|---|---|---|
| `/?loyer=1200` : demandes de `vie-locale.json` | une seule, la carte étant prête | 1, « carte prête » ; réponse 200, 872 529 octets lus (la taille du fichier servi) |
| `/?loyer=1200` : communes de la liste | 34 674 (le compte du vérificateur de la tâche 1, recalculé ici par `evaluer` sur les fichiers) | 34 674 |
| `/?loyer=1200&vie=commerces:75` : demandes de `vie-locale.json` | une seule, avant que la carte existe (avec les autres données) | 1, « pas de carte » |
| `/?loyer=1200&vie=commerces:75` : communes de la liste | 4 426 (recompte à la main dans le script, sans le code du filtre : parmi les 34 674, celles qui ont au moins un habitant et une note de commerces absente ou d'au moins 75 ; `evaluer` donne aussi 4 426) | 4 426 (30 248 écartées par les commerces) |
| Fichier mis en erreur par le script (réponse 500), `/?loyer=1200` | « Vie locale indisponible. » et « Réessayer » dans la catégorie, une seule alerte dans la page, 6 cases de la mairie actives, « Services » actif, liste de 34 674 | conforme |
| Fichier rétabli, « Réessayer » | focus sur le titre « Vie locale », une demande de plus, réponse 200, plus d'alerte | conforme |

## Ce que cette mesure ne couvre pas
Le délai de 15 s sans réponse (prouvé par le test à l'horloge simulée, pas sur la version construite) ; l'hébergeur (poids compressé et vitesse en ligne : tâche 6) ; les six lignes et le bloc de la fiche, qui n'existent pas encore. « 4 426 » dépend des valeurs servies : un retrait décidé à la démo le change.

# Tâche 3 — les six lignes mesurées dans la vraie page (2026-12-04, 22:49 à 22:51)

## En bref
Les six lignes sont dans « Vie locale », devant « Mairie élue en 2026 ». Mesuré sur la version construite (`npm run build`, servie par `npx vite preview --port 4180`), vraies données, police du site, dans un Chromium piloté par [captures/T3-preuve.mjs](captures/T3-preuve.mjs) : bureau (1 440 × 900), puis 390 × 844, 375 × 667 et 375 × 548 au toucher ; sortie : [captures/T3-preuve.txt](captures/T3-preuve.txt) (42 vérifications, toutes « ok »).

**Hauteur ajoutée au téléphone (H226, condition d'arrêt de la tâche) : 333 px à 390 px, pour une limite de 350.** C'est le chiffre attendu par le plan, au pixel près : 6 lignes de 46 px, 5 écarts de 8 px, et 17 px pour le filet (8 + 1 + 8). Mesure : la distance, dans la page, entre le haut du contenu de la catégorie et le titre « Mairie élue en 2026 », qui commençait en haut de ce contenu avant la tâche. Même chiffre à 375 px.

| Mesure dans la page | Limite ou attendu | 390 × 844 | 375 × 667 | Bureau 1 440 × 900 |
|---|---|---|---|---|
| Hauteur ajoutée par les six lignes et le filet | 350 px au plus à 390 px (H226) ; 333 attendus (plan) | **333 px** | 333 px | 493,7 px (forme B, sans limite) |
| Hauteur d'une ligne | 46 px (plan) | 46 px, les six | 46 px, les six | 66,3 px ; 85,8 px avec « Au moins » ou « Sous » |
| Hauteur d'une case | 44 px au moins au toucher | 44 px | 44 px | 44 px |
| Place du texte dans une case | plus que le plus long libellé | 80 px | 76 px | 93 px |
| « Satisfaisante », le plus long libellé de case | tient dans la case, sur une ligne | 69,4 px | 69,4 px | 69,4 px |
| « Diversifiée », « Limitée », « Bonne », « 38 ans », « 10 » | idem | 56,7 · 40,6 · 35,4 · 34,6 · 12,9 px | les mêmes | les mêmes |
| « Services de proximité » (116 px sur une ligne) | sur deux lignes au téléphone (forme A) | 2 lignes, 61,3 px dans 84 | 2 lignes, 61,3 px dans 80 | 1 ligne |
| « Commerces », « Restaurants », « Âge moyen » | sur une ligne dans leur colonne | 64,4 · 64,2 · 59,8 px dans 84 | dans 80 | — |
| Libellés de case coupés ou sur deux lignes (condition d'arrêt à 375 px) | aucun | aucun | **aucun** | aucun |

Les largeurs retrouvent celles de /breakdown (« Satisfaisante » 70 px, « Diversifiée » 57, « Limitée » 41 ; 80 px par case à 390 px, 76 à 375).

| Parcours sur les vraies données | Attendu | Trouvé |
|---|---|---|
| `/?loyer=1200` : ce qu'on lit dans la catégorie | six lignes dans l'ordre de R64, « Au moins » et « Sous », puis la mairie ; 24 pastilles, aucune cochée, aucune inactive une fois le fichier arrivé | conforme, aux trois largeurs |
| « Diversifiée » pour « Commerces » | adresse `/?loyer=1200&vie=commerces:75` ; liste de 4 426 communes (recompte à la main du script, sans le code du filtre, le même qu'en tâche 2) | 4 426, aux trois largeurs, au clic et au toucher |
| « Vie locale » repliée | « 1 choix » | « 1 choix » |
| Au clavier, en bureau : Entrée sur « Satisfaisante », puis Tab et Espace | `vie=commerces:60`, 6 975 communes (recompte à la main), « Diversifiée » décochée ; puis `vie=commerces:75` | conforme |
| Fiche de Saint-Véran (05157, commerces 30), ouverte par la recherche avec « Diversifiée » cochée | raison « Commerces 30 : sous ton niveau « Diversifiée » (75) » | la même |
| « Diversifiée » touchée encore | décochée, adresse `/?loyer=1200`, 34 674 communes | conforme |
| 375 × 548, à l'ouverture | le curseur « Loyer maximum » entier dans la feuille et à l'écran (H48 d'interface-telephone) | curseur de 518,5 à 536,5 px, feuille à partir de 210 px, écran de 548 px |

## Ce que cette mesure ne couvre pas
Un vrai téléphone : c'est un Chromium réglé à ces tailles, avec le toucher ; les largeurs de texte de Safari sur iPhone peuvent différer d'un pixel (la marge est de 6,6 px à 375 px pour « Satisfaisante »). La taille du texte agrandie par l'utilisateur dans son téléphone. Les cinq autres lignes de bout en bout (tâche 4), le bloc de la fiche (tâche 5), la réaction de la carte (tâche 4). « 4 426 » et « 6 975 » dépendent des valeurs servies.

# Tâche 4 — réaction (H163 de services, étendue à la vie locale), 2026-12-14 13:23 à 13:39

## En bref
**Décocher « 1 » des restaurants fait réagir la carte en + 100 à + 151 ms de plus que le geste témoin (le curseur du prix), pour une limite de + 115 ms : au-delà dans 5 tours sur 6. C'est la condition d'arrêt de la tâche (retour à Vincent).** Mais le geste qui a fixé cette limite, « Ville dense » décochée (déjà en ligne), coûte aujourd'hui **+ 205 à + 232 ms**, et autant sur la version d'avant la tranche (+ 216 à + 231 ms, même machine, même heure) : c'est la machine du jour qui a doublé l'écart de référence (+ 101 à + 116 ms le 2026-11-26), pas la vie locale. Dans chaque tour, « 1 » des restaurants décochée reste 80 à 105 ms sous « Ville dense » décochée.

## Méthode
Script [captures/T4-mesure-reaction.mjs](captures/T4-mesure-reaction.mjs), copie de celui de la révision des services (`docs/plans/2026-11-26-services-revision/captures/T1-mesure-reaction.mjs`) : version construite du commit de la tâche (`2bab92c`, `npm run build`, servie par `npx vite preview --port 4180`, `version.txt` relu), vraies données, 1 440 × 900, processeur ralenti 4 fois (CDP `Emulation.setCPUThrottlingRate`), rendu logiciel ; du keydown à la deuxième image après le changement d'adresse ; médiane de 15 essais par sens ; 2 tours par passage ; le témoin et « Ville dense » remesurés à chaque tour. Ajouts au modèle : le geste « 1 » pour « Restaurants » ; le choix du fond (`FOND=uni`, style local uni comme le modèle, ou `FOND=ign`, le vrai fond Plan IGN) ; jusqu'à 3 ouvertures si la carte n'est pas prête en 60 s ou tombe sur le fond de secours ; `SANS_VIE=1` pour la version d'avant la tranche. Aucun Playwright de la suite ne tournait. Avant la tranche : commit `89aa192` (début de la tranche, aucun code de page de la vie locale), construit dans un `git worktree` du scratchpad, servi sur le port 4181, retiré ensuite.

## Résultats (médianes, écart au témoin du même tour)
| Passage (fond, version, heure, charge sur 1 / 5 / 15 min) | Témoin : prix, un cran | « 1 » restaurants cochée | **« 1 » restaurants décochée** | « Ville dense » cochée | « Ville dense » décochée (référence) |
|---|---|---|---|---|---|
| Uni, tâche `2bab92c`, 13:23-13:26, 4,7 / 5,6 / 4,9 → 7,6 / 6,0 / 5,2 | 273 · 272 ms | + 33 · + 34 | **+ 146 · + 135** | + 51 · + 54 | + 231 · + 232 |
| Réel (Plan IGN), tâche, 13:30-13:34, 2,6 / 4,5 / 4,7 → 3,9 / 4,3 / 4,6 | 345 · 347 ms | + 27 · − 7 | **+ 140 · + 100** | + 28 · + 26 | + 227 · + 205 |
| Uni, **avant la tranche** `89aa192`, 13:34-13:36, 3,8 / 4,2 / 4,5 → 3,1 / 3,7 / 4,3 | 258 · 258 ms | — | — | + 64 · + 50 | + 216 · + 231 |
| Uni, tâche (second passage), 13:36-13:39, 2,8 / 3,7 / 4,3 → 5,9 / 4,4 / 4,5 | 259 · 273 ms | + 46 · + 45 | **+ 146 · + 151** | + 62 · + 49 | + 231 · + 231 |

Communes qui passent (prix 1 200 €) : 34 674 sans rien ; 13 994 avec « 1 » restaurant ou plus (décocher recolore donc 20 680 communes) ; 643 avec « Ville dense ». Sorties : [T4-reaction-fond-uni.txt](captures/T4-reaction-fond-uni.txt), [T4-reaction-fond-ign.txt](captures/T4-reaction-fond-ign.txt), [T4-reaction-avant-tranche.txt](captures/T4-reaction-avant-tranche.txt), [T4-reaction-fond-uni-2.txt](captures/T4-reaction-fond-uni-2.txt).

**Le pire cas de la vie locale, en plus du plan** : un cran plus sévère garde moins de communes, et le décocher en recolore davantage. « 38 ans » (âge moyen) n'en garde que 1 931 : mesuré de la même façon (fond uni, version de la tâche, 13:48-13:51, charge 5,2 / 4,8 / 4,6 → 8,8 / 6,5 / 5,3) : témoin 297 · 291 ms ; « 38 ans » cochée + 41 · + 48 ; **décochée + 213 · + 247 ms** ; « Ville dense » décochée + 224 · + 216 dans les mêmes tours. Le pire geste de la vie locale coûte donc autant que le pire geste déjà en ligne. Sortie : [T4-reaction-fond-uni-age-38.txt](captures/T4-reaction-fond-uni-age-38.txt).

Ce que la tranche change aux gestes déjà en ligne, à la même heure sur fond uni : le témoin passe de 258 ms à 259-273 ms (0 à + 15 ms) ; « Ville dense » décochée de 474-489 ms à 490-504 ms (+ 15 à + 30 ms).

## Le vrai fond
Le style Plan IGN reste parfois sans réponse dans le Chromium du script (plus de 15 s) alors que `curl` l'obtient en 0,2 à 0,4 s et qu'un `fetch` depuis une page vide de `localhost` l'obtient en 65 à 240 ms ; la page passe alors au fond de secours au bout de 8 s (R8). Passager : une ouverture sur deux environ ; le script rouvre la page (1 nouvel essai pour ce passage). Sondes jetables : [T4-sonde-fond-ign.txt](captures/T4-sonde-fond-ign.txt). Le passage sur le vrai fond a été mesuré entièrement sur le fond IGN (attribut `data-fond` relu à chaque ouverture). Sur fond uni, l'attribut dit aussi « ign » : il dit que le style a répondu (ici le style local du script), pas lequel.

## Ce que cette mesure ne couvre pas
Un ordinateur ou un téléphone réel (processeur ralenti 4 fois dans un Chromium à rendu logiciel, comme les mesures d'emploi et de services) ; les autres crans et lignes que « 1 » des restaurants et « 38 ans » (même chemin de calcul ; leur coût suit sans doute le nombre de communes recolorées, hypothèse non mesurée) ; pourquoi la machine du jour est deux fois plus lente sur « Ville dense » que le 2026-11-26 (non cherché).

# Tâche 5 — le bloc « Vie locale » de la fiche, mesuré dans la vraie page (2026-12-14, 18:09 à 18:10)

## En bref
Mesuré sur la version construite du commit `2833390` (`npm run build`, servie par `npx vite preview --port 4180`), dans un Chromium piloté par [captures/T5-preuve.spec.ts](captures/T5-preuve.spec.ts) ; sortie : [captures/T5-preuve.txt](captures/T5-preuve.txt). Vraies données sur le vrai fond Plan IGN (une ouverture suffisait à chaque fois ce jour-là).

| Mesure | Attendu (plan) | Trouvé |
|---|---|---|
| Largeur d'une ligne du bloc en bureau | 286 px utiles | **286 px** (358 px à 390 × 844) |
| Ligne la plus longue en bureau, « Services de proximité : aucun service recensé (0) » | sur deux lignes (304 px pour 286) | **sur deux lignes** : 51 px de haut contre 30 pour une ligne simple ; le libellé (« Services de / proximité ») et la valeur (« aucun service recensé / (0) ») passent chacun sur deux lignes ([capture](captures/T5-fiche-deux-lignes-1440x900-bloc.png)) |
| Autres lignes en bureau (Portmer, Auch, L'Île-d'Yeu, Jacob-Bellecombette) | — | une ligne chacune, 29 à 30 px ; la plus large, « Culture : offre culturelle satisfaisante (70) », 46 + 208 px dans 286 |
| Fiche d'Auch (32013), fichier servi | Commerces 100, Restaurants 42, Services 100, âge 453 dixièmes (AC-20) | « Commerces : offre diversifiée (100) », « Restaurants : 42 », « Services de proximité : offre diversifiée (100) », « Culture : offre culturelle diversifiée (95) », « Soins : bonne offre de soins (75) », « Âge moyen : 45,3 ans (France : 42,0) » |
| Fiche de L'Île-d'Yeu (85113) à 1 440 × 700 : dernière phrase | lisible en faisant défiler la fiche | entière à l'écran, de 543 à 667 px, fiche de 16 à 684 px |

Commune sans service choisie par le script (la plus peuplée de celles dont la note de services vaut 0) : Jacob-Bellecombette (73137, 4 499 habitants), commerces 30, restaurants 1, services 0.

## Ce que cette mesure ne couvre pas
Un vrai téléphone ou un vrai ordinateur (Chromium réglé à ces tailles) ; la taille du texte agrandie par l'utilisateur ; les autres communes à « aucun … recensé » ou « aucune offre … accessible » (même largeur de bloc, libellés plus ou moins longs).

# Tâche 6 — le fichier servi par la version construite (2026-12-14, 23:20, et 2026-12-15)

## En bref
Mesuré sur `dist/data/vie-locale.json`, produit par `npm run build` au commit `00fda9b` (`dist/version.txt` = `00fda9b238d7790f591d723bd0d08cddfa294792`) : **identique octet pour octet** à `public/data/vie-locale.json` (`cmp`), même empreinte que le fichier de la tâche 0c. Tous les comptes de la tâche 0c qui portent sur le fichier servi se retrouvent **sans un écart**. Script jetable : [captures/T6-comptes.py](captures/T6-comptes.py) (`python3 -I`, jointure par code INSEE) ; sortie : [captures/T6-comptes.txt](captures/T6-comptes.txt).

## Poids
| Mesure | Tâche 6 (fichier servi) | Tâche 0c | Limite (H224 amendée) |
|---|---:|---:|---:|
| brut | 872 529 | 872 529 | — |
| `/opt/homebrew/bin/brotli -q 3 -c dist/data/vie-locale.json \| wc -c` | **206 715** | 206 715 | 250 000 |

sha256 : `b9c78f327f33b9b8f3286f05953713c8aa0813f326b1f18e32823b50af848924` (celui de la tâche 0c).

## Comptes refaits sur le fichier servi
| Compte | Tâche 0c | Tâche 6 |
|---|---:|---:|
| communes dans le fichier, codes distincts, mêmes codes que `communes.json` | 34 746 | 34 746, oui |
| clés, dans l'ordre | `codes`, `commerces`, `restaurants`, `services`, `culture`, `soins`, `age`, `age_france` | les mêmes |
| `age_france` | 420 | 420 |
| culture ≥ 30 / ≥ 60 / ≥ 75 | 34 537 / 28 787 / 16 530 | 34 537 / 28 787 / 16 530 |
| culture sans chiffre / à 0 | 10 / 9 | 10 / 9 |
| communes **habitées** sans note de culture | 4 (Suzan, Villefranche-le-Château, Île-de-Sein, Île-Molène) | 4, les mêmes (09304, 26375, 29083, 29084) |
| soins ≥ 30 / ≥ 60 / ≥ 75 | 33 472 / 12 717 / 4 140 | 33 472 / 12 717 / 4 140 |
| soins sans chiffre / à 0 | 13 / 0 | 13 / 0 |
| communes **habitées** sans note de soins | 7 (les 4 mêmes, Île-d'Aix, Île-de-Batz, Hœdic) | 7, les mêmes (09304, 17004, 26375, 29082, 29083, 29084, 56085) |
| commerces ≥ 30 / 60 / 75 (tâche 0b) | 14 419 / 7 041 / 4 490 | 14 419 / 7 041 / 4 490 |
| services ≥ 30 / 60 / 75 (tâche 0b) | 11 895 / 4 687 / 3 107 | 11 895 / 4 687 / 3 107 |
| restaurants ≥ 1 / 3 / 10 (tâche 0b) | 14 066 / 5 062 / 1 598 | 14 066 / 5 062 / 1 598 |
| âge strictement sous 380 / 420 / 500 dixièmes (tâche 0b) | 1 946 / 10 613 / 29 922 | 1 946 / 10 613 / 29 922 |

## Communes de la vérification de bout en bout (details.md, l. 114-123), lues par code INSEE
| Commune | Commerces | Restaurants | Services | Culture | Soins | Âge (dixièmes) | details.md |
|---|---:|---:|---:|---:|---:|---:|---|
| Auch (32013) | 100 | 42 | 100 | 95 | 75 | 453 | 100, 42, 100, 45,3 ans : identique |
| Mende (48095) | 100 | 22 | 100 | 95 | 77 | 422 | passe « Diversifiée » |
| Saint-Véran (05157) | 30 | 9 | 20 | 45 | 18 | 511 | commerces 30, restaurants 9 : identique |
| Chamonix-Mont-Blanc (74056) | 85 | 104 | 100 | 80 | 85 | 450 | passe « Diversifiée » et « 10 » |
| Bordeaux (33063) | 100 | 953 | 100 | 99 | 96 | 378 | passe « 42 ans » |
| Le Havre (76351) | 100 | 255 | 100 | 100 | 78 | 408 | passe « 42 ans » |
| Celles (15031) | 0 | 0 | 0 | 76 | **59** | 469 | « Soins » a une valeur |
| Chalinargues (15035) | 5 | 1 | 20 | 64 | **55** | 505 | idem |
| Chavagnac (15047) | 0 | 0 | 0 | 60 | **51** | 543 | idem |
| Sainte-Anastasie (15171) | 0 | 0 | 0 | 68 | **54** | 501 | idem |
| Neussargues-Moissac (15141), commune d'origine (D11) | 80 | 2 | 50 | 76 | 62 | 563 | pour comparer |

Aucune valeur réelle ne diffère de celles que details.md écrit.

## Ce que cette mesure ne couvre pas
Le fichier servi en ligne (`/ship` rejoue les étapes sur la version en ligne) ; la justesse des notes sur le terrain (tableau de crédibilité, jugé par Vincent à la démo).
