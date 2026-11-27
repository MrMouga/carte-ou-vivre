"""Vie locale de chaque commune de la carte (tranche vie-locale) : public/data/vie-locale.json.

Tâche 0b : commerces, restaurants, services de proximité (R65) et âge moyen (R67). Tâche 0c : culture et soins (R66).

Sources (figées en tâche 0a : `python3 -I scripts/data/sources.py --vie-locale` ; empreintes ci-dessous, dans CLAUDE.md
et dans docs/plans/2026-11-27-vie-locale/mesure-tache-0.md), les deux zip lus en continu, sans rien extraire :
- data-raw/bpe-2025/BPE25.zip : base permanente des équipements 2025 (Insee, Licence Ouverte 2.0), `BPE25.csv`, une
  ligne par équipement ; colonnes lues : `DEPCOM` (commune, arrondissements de Paris, Lyon, Marseille tels quels), `DEP`,
  `TYPEQU` (sorte, H214), `TYPERESTO` (sorte de restaurant, pour A504) ;
- data-raw/rp-2023/DS_RP_TD_POPULATION_AGESEX_PRINC_2023_CSV_FR.zip : recensement 2023, population par âge et sexe
  (Insee, Licence Ouverte 2.0), `…_data.csv` ; colonnes lues : `GEO`, `GEO_OBJECT`, `AGE`, `SEX`, `OBS_VALUE` ;
- data-raw/vie-locale-carreaux.csv.gz : extrait de la tâche 0a du fichier Insee « accès de la population aux
  équipements » (Licence Ouverte), une ligne par commune (`depcom`), IRIS et carreau, sa population (`pop`) et une colonne
  par sorte de culture et de soins (durée en minutes non arrondie, vide sans temps). Un carreau à cheval sur plusieurs
  IRIS a une ligne par IRIS : des parts, chaque ligne compte pour sa population ; `iris` et `idSrc` ne sont pas lus ;
- data-raw/drees-apl/apl-*.xlsx : accessibilité potentielle localisée 2024 (Drees, Licence Ouverte 2.0), feuille
  « APL 2024 » des quatre classeurs (généralistes, chirurgiens-dentistes, infirmiers, kinésithérapeutes) ;
- data-raw/v_mvt_commune_2025.csv : mouvements des communes du COG 2025 (Insee), pour le recalage de D11 ;
- public/data/communes.json : codes et populations des communes de la carte ;
- scripts/data/vie-locale-retraits.csv : valeurs retirées (H228), colonnes `code`, `reglage`, `preuve`.

Règles (une fonction chacune, appelée sur les vrais fichiers et sur les extraits des tests) :
- H214 (`lire_equipements`) : « dans la commune » = la commune `DEPCOM` de l'équipement ; les départements 97x sont
  écartés ; les arrondissements vont à leur ville, par une table passée en paramètre ;
- R65, D4 (`note`) : somme des poids des sortes dont au moins un équipement est dans la commune ; plusieurs équipements
  d'une sorte, ou plusieurs codes d'une même sorte (supérette et épicerie), ne comptent qu'une fois ;
- R65, D5 (`lire_equipements`) : restaurants = équipements A504 dont `TYPERESTO` vaut `5610A` ;
- R65 (`valeurs_equipements`) : population 0 → pas de chiffre, quels que soient les équipements ;
- R67, H218 (`lire_ages`, `annees`) : lignes `GEO_OBJECT` = `COM` et `SEX` = `_T`, âges `Y0` à `Y99` et `Y_GE100`
  (compté 100), la ligne `AGE` = `_T` exclue ; Paris, Lyon, Marseille : leur ligne `COM`, pas leurs arrondissements
  (`ARM`) ; la colonne `RP_MEASURE` n'est pas un filtre (le script contrôle qu'elle n'a qu'une valeur) ;
- R67, H215 (`dixiemes`) : âge moyen = Σ âge × population ÷ Σ population, en dixièmes d'année entiers, arrondi une
  seule fois, moitié vers le haut, par un calcul exact (fractions ; jamais `round()`, qui arrondit au pair) ;
  population 0 ou aucune ligne `COM` → pas de chiffre ;
- H218 (`calculer`) : `age_france` = le même calcul sur toutes les communes habitées de la carte réunies ;
- R66, R52 de services (`lire_temps`) : le temps d'une commune pour une sorte est celui que la moitié de ses habitants
  ne dépasse pas (`mediane`), arrondi une seule fois à la minute, moitié vers le haut, au moins 1 (`arrondi`) : le même
  code que les services (`mediane`, `arrondi`, `plus_petit`, `fixe`, `code_carte` de services.py, rien d'autre) ;
- H216, D6 (`lire_temps`, `points_temps`) : une sorte sans aucune ligne à temps dans l'extrait est « sans temps » : elle
  donne tous ses points si elle est dans la commune (base des équipements). Aucune au 2026-11-27 : le vrai calcul s'arrête
  s'il en trouve une (les deux notes sont entièrement en temps de voiture) ;
- R66, D6 (`points_temps`, `coefficient`) : culture = Σ poids × coefficient du temps arrondi (≤ 10 min 100 %, ≤ 20 75 %,
  ≤ 30 50 %, ≤ 45 25 %, au-delà 0) ; une sorte sans temps pour la commune compte 0 ; aucun temps pour aucune sorte : pas
  de chiffre ;
- H217, H220 (`lire_apl`) : colonnes des classeurs repérées par leur titre, espaces de bord retirées (l'en-tête est la
  ligne qui porte « Code commune INSEE », la ligne d'unités n'a pas de code) : le titre qui commence par « APL aux »
  (généralistes : celui qui contient « 65 ans ou moins »), celui qui commence par « Population standardisée »,
  « Population totale 2022 » ; un titre absent ou en double arrête le script ; outre-mer (97x) écarté ; nombres lus en
  `Decimal` (flottants longs : « 1.7889999999999999 ») ;
- H217 (`rangs`) : rang parmi les Français d'une profession = part (0 à 100, non arrondie) de la « Population totale »
  des communes d'APL strictement inférieure, sur les lignes qui sont une commune habitée de la carte ou un
  arrondissement ; Paris, Lyon, Marseille : moyenne des APL de leurs arrondissements pondérée par la population
  standardisée, population totale = leur somme, une ligne de la ville entière est ignorée ; une valeur vide n'entre dans
  aucun rang ;
- D11 (`lire_origines`, `rangs`) : une commune habitée absente d'un classeur reprend l'APL et le rang de la commune dont
  elle est issue (mouvement de type 21, rétablissement ; la ligne d'une commune vers elle-même n'est pas un recalage),
  sans ajouter sa population ; absente et sans mouvement : arrêt, avec son code ;
- R66, D7 (`parts_soins`) : soins = Σ poids × rang ÷ 100 (généralistes de 65 ans ou moins 25, dentistes 10, infirmiers
  10, kinés 5) + Σ poids × coefficient du temps (pharmacie 15 et laboratoire 5 : ≤ 5 min 100 %, ≤ 10 80 %, ≤ 15 60 %,
  ≤ 20 40 %, ≤ 30 20 % ; dix spécialistes, 30 points : ≤ 15 min 100 %, ≤ 30 80 %, ≤ 45 60 %, ≤ 60 40 %, ≤ 75 20 %) ;
  pas de chiffre si l'une des quatre APL manque ou si aucune sorte de soins n'a de temps ;
- R66 (`calculer`) : population 0 → pas de chiffre, sans lire ni les temps ni la Drees (sa ligne ne compte dans aucun
  rang) ;
- H215 (`entier`) : les notes sont calculées en fractions exactes, puis arrondies une seule fois à l'entier, moitié
  vers le haut ;
- H228 (`retirer`) : chaque (code, réglage) de vie-locale-retraits.csv devient « pas de chiffre », avant l'écriture.

Sortie (plan, « Le fichier de la vie locale ») : {"codes": [34 746 codes, ordre de communes.json], "commerces": [...],
"restaurants": [...], "services": [...], "culture": [...], "soins": [...], "age": [...], "age_france": 420} ; un entier
ou `null` (pas de chiffre) par commune, dans l'ordre de `codes` ; l'âge en dixièmes d'année (453 = 45,3 ans). Lu par
src/domain/vieLocale.ts (`lireVieLocale`). Les comptes contrôlés portent sur les valeurs servies, relues dans le
fichier : un retrait en déplace un d'une unité, et se note alors dans ATTENDU.

Contrôles de la tâche 0c, avec arrêt : aucune sorte « sans temps » ; les 4 communes du Cantal recalées sur 15141, et
elles seules ; la fonction de rang, appliquée à la colonne « tous âges » des généralistes, rend à 0,1 près les 14 rangs
de mesures.md ; notes entre 0 et 100, moitiés de la note de soins entre 0 et 50 ; 50 communes habitées au plus sans
note de culture, et 50 au plus sans note de soins ; une note de soins pour les 4 communes du Cantal (AC-20) ; la note
de culture « présence seule » des 7 communes connues égale à celle de mesures.md, une note en temps plus basse étant
expliquée par une sorte présente à plus de 10 min ; poids du fichier en `brotli -q 3` : 250 Ko au plus (H224).

Usage : python3 -I scripts/data/vie_locale.py  (s'arrête sur le premier contrôle qui échoue ; environ 1 min 15 s)
        python3 -I scripts/data/vie_locale.py --communes <fichier.json> [--extrait-equipements <fichier.csv>]
            [--extrait-ages <fichier.csv>] [--extrait-temps <fichier.csv>] [--extrait-apl <dossier>] [--rangs]
            [--retraits <fichier.csv>]
        Mode de test : `--communes` = {"populations": {"<code>": habitants}, "arrondissements": {"<code>": "<ville>"}}
        (les communes du calcul, à la place de communes.json) ; les extraits sont des lignes au format des sources
        (mêmes noms de colonnes ; séparateur « ; » pour les équipements et les âges, « , » pour les temps) ;
        `--extrait-apl` = un dossier avec les quatre classeurs en CSV (`apl-medecins-generalistes.csv`…, séparateur « ; »,
        les lignes de la feuille « APL 2024 » telles quelles : titre, en-tête, unités, données) et `mouvements.csv` au
        format de v_mvt_commune_2025.csv ; le fichier qui serait servi est écrit sur la sortie standard, par le même
        chemin que le vrai calcul ; une colonne dont l'extrait n'est pas donné reste à `null` (la culture demande les
        temps, les soins les temps et les classeurs) ; sans `--retraits`, aucun retrait ; `--rangs` : écrit à la place
        les rangs parmi les Français, {"<profession>": {"<code>": rang de 0 à 100 | null}}.
"""
import csv
import gzip
import hashlib
import io
import json
import os
import subprocess
import sys
import zipfile
from decimal import Decimal, InvalidOperation, getcontext
from fractions import Fraction

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)  # `python3 -I` : le dossier du script n'est pas dans le chemin d'import
from communes import feuille_xlsx  # noqa: E402
from services import arrondi, code_carte, fixe, mediane, plus_petit  # noqa: E402  (R52 : le même code, rien d'autre)

ROOT = os.path.join(ICI, '..', '..')
RAW = os.path.join(ROOT, 'data-raw')
OUT = os.path.join(ROOT, 'public', 'data')
RETRAITS = os.path.join(ICI, 'vie-locale-retraits.csv')

# Fichiers figés par la tâche 0a (2026-11-27) : un fichier changé arrête le script.
BPE = 'bpe-2025/BPE25.zip'
RP = 'rp-2023/DS_RP_TD_POPULATION_AGESEX_PRINC_2023_CSV_FR.zip'
CARREAUX = 'vie-locale-carreaux.csv.gz'
MVT = 'v_mvt_commune_2025.csv'
# R66, D7 : (profession, poids, classeur de la Drees) ; 50 points en tout.
PROFESSIONS = [
    ('generalistes', 25, 'apl-medecins-generalistes'),
    ('dentistes', 10, 'apl-chirurgiens-dentistes'),
    ('infirmiers', 10, 'apl-infirmiers'),
    ('kines', 5, 'apl-kinesitherapeutes'),
]
FICHIERS = {
    BPE: 'afb4d8bd07a66b5f63b68ea9eef16da63413d3ec53d9e77fa4b9ac3c9f02e0c4',
    RP: '48e2c39b3fc44b33cd5a72101dd5b2562969c63b4f22e1bda99b150964480fa7',
    CARREAUX: '7b99c61a9c85d27657117d25857f9d522493c87a3b9a0ed5a9bc58d356c4d10c',
    'drees-apl/apl-medecins-generalistes.xlsx': '21c73deff57dc7a83a3cd6fcfd5b5ceb8c7a40e98590a50b5b1194f2dd4d75a2',
    'drees-apl/apl-chirurgiens-dentistes.xlsx': '4ea8993bdecd3f374956e660b911543d1db7311c89185e3c3c6703100e999d26',
    'drees-apl/apl-infirmiers.xlsx': '88ccec68ad2785f61540d63cf45e28721ffaef9656b2df48a28cd22fd53a56fd',
    'drees-apl/apl-kinesitherapeutes.xlsx': '0670e8b29c5fee5fddffaa6b9f53c5d5d9e49e5c7634b2ca423ac9cbbe8bf366',
    MVT: '731fca6b9d330b70d654c3c019f43048df376a90dcb93414641526adc21d8c84',
}
BPE_CSV = 'BPE25.csv'
RP_CSV = 'DS_RP_TD_POPULATION_AGESEX_PRINC_2023_data.csv'
FEUILLE_APL = 'APL 2024'

# Les six réglages, dans l'ordre de R70 : ce sont les colonnes du fichier.
REGLAGES = ['commerces', 'restaurants', 'services', 'culture', 'soins', 'age']
# R65, D4, H214 : (sorte, poids, codes de la base des équipements) ; total 100 par table.
COMMERCES = [
    ('boulangerie', 30, ['B207']),
    ('épicerie ou supérette', 30, ['B201', 'B202']),
    ('boucherie', 15, ['B204']),
    ('primeur', 10, ['B208']),
    ('autres alimentaires', 5, ['B210']),
    ('poissonnerie', 5, ['B206']),
    ('boissons', 5, ['B209']),
]
SERVICES = [
    ('poste', 20, ['A206', 'A207', 'A208']),
    ('coiffeur', 20, ['A501']),
    ('banque', 15, ['A203']),
    ('fleuriste', 10, ['B312']),
    ('quincaillerie', 10, ['B309']),
    ('presse', 10, ['B325']),
    ('librairie', 5, ['B324']),
    ('pressing', 5, ['A506']),
    ('optique', 5, ['B313']),
]
RESTAURANT, TRADITIONNEL = 'A504', '5610A'  # D5 : restauration traditionnelle ; 5610B et 5610C exclues
# R66 : paliers (temps arrondi en minutes, au plus → part des points gardée) ; au-delà du dernier palier, 0.
GRILLE_CULTURE = [(10, Fraction(1)), (20, Fraction(3, 4)), (30, Fraction(1, 2)), (45, Fraction(1, 4))]
GRILLE_COURANTS = [(5, Fraction(1)), (10, Fraction(4, 5)), (15, Fraction(3, 5)), (20, Fraction(2, 5)), (30, Fraction(1, 5))]
GRILLE_SPECIALISES = [(15, Fraction(1)), (30, Fraction(4, 5)), (45, Fraction(3, 5)), (60, Fraction(2, 5)), (75, Fraction(1, 5))]
# R66, D6, D7, H214 : (sorte, poids, codes de la base des équipements = colonnes de l'extrait des temps, grille).
CULTURE = [
    ('cinema', 30, ['F303'], GRILLE_CULTURE),
    ('bibliotheque', 25, ['F307'], GRILLE_CULTURE),
    ('spectacle', 20, ['F315'], GRILLE_CULTURE),
    ('exposition', 15, ['F312'], GRILLE_CULTURE),
    ('conservatoire', 5, ['F305'], GRILLE_CULTURE),
    ('patrimoine', 5, ['F313'], GRILLE_CULTURE),
]
SOINS = [  # la moitié « temps » de la note (50 points) ; l'autre moitié : PROFESSIONS
    ('pharmacie', 15, ['D307'], GRILLE_COURANTS),
    ('laboratoire', 5, ['D302'], GRILLE_COURANTS),
    ('ophtalmologue', 5, ['D270'], GRILLE_SPECIALISES),
    ('gynecologue', 5, ['D276'], GRILLE_SPECIALISES),
    ('cardiologue', 5, ['D266'], GRILLE_SPECIALISES),
    ('dermatologue', 3, ['D267'], GRILLE_SPECIALISES),
    ('pediatre', 3, ['D272'], GRILLE_SPECIALISES),
    ('radiologue', 3, ['D274'], GRILLE_SPECIALISES),
    ('psychiatre', 2, ['D269'], GRILLE_SPECIALISES),
    ('orl', 2, ['D271'], GRILLE_SPECIALISES),
    ('gastro', 1, ['D268'], GRILLE_SPECIALISES),
    ('pneumologue', 1, ['D273'], GRILLE_SPECIALISES),
]
EN_TEMPS = CULTURE + SOINS  # les 18 sortes de l'extrait des temps
DEC_DUREE = 2   # durées de l'Insee : au plus 2 décimales (centièmes de minute)
DEC_POP = 16    # populations des carreaux : au plus 16 décimales (comme services.py)
# Sortes dont la présence dans la commune est gardée : celles de R65, et les 18 de R66 pour le cas d'une sorte « sans
# temps » (D6, H216).
SORTES_LUES = ({t for table in (COMMERCES, SERVICES) for _, _, types in table for t in types}
               | {t for _, _, types, _ in EN_TEMPS for t in types})
CENT_ANS_OU_PLUS = 'Y_GE100'  # H218 : compté 100

# Paris, Lyon, Marseille : premier et dernier arrondissement (codes de la base des équipements).
PLM = {'75056': (75101, 75120), '69123': (69381, 69389), '13055': (13201, 13216)}
ARRONDISSEMENTS = {str(a): ville for ville, (premier, dernier) in PLM.items() for a in range(premier, dernier + 1)}
POP_0 = ['55039', '55050', '55139', '55189', '55239', '55307']  # les 6 villages détruits de la Meuse

# Contrôles (plan, tâche 0b ; docs/specs/2026-11-27-vie-locale/mesures.md), sur les valeurs servies.
ATTENDU = {
    'communes': 34746,
    'equipements': 2921770,  # H219
    'commerces': {'à 0': 18526, 'sans chiffre': 6, '≥ 30': 14419, '≥ 60': 7041, '≥ 75': 4490},
    'services': {'à 0': 14882, 'sans chiffre': 6, '≥ 30': 11895, '≥ 60': 4687, '≥ 75': 3107},
    'restaurants': {'sans chiffre': 6, '≥ 1': 14066, '≥ 3': 5062, '≥ 10': 1598},
    # Âge en dixièmes servis, strictement sous le seuil (R68 ; recalcul du 2026-11-27, D8).
    'age': {'sans chiffre': 6, '< 380': 1946, '< 420': 10613, '< 500': 29922},
    'age_france': 420,
}
# AC-20 : commerces, restaurants, services, âge en dixièmes.
AC20 = {
    '32013': (100, 42, 100, 453),    # Auch
    '76351': (100, 255, 100, 408),   # Le Havre
    '85194': (100, 129, 100, 533),   # Les Sables-d'Olonne
    '48095': (100, 22, 100, 422),    # Mende
    '74056': (85, 104, 100, 450),    # Chamonix-Mont-Blanc
    '05157': (30, 9, 20, 511),       # Saint-Véran
    '33063': (100, 953, 100, 378),   # Bordeaux
}
TEMOINS = ['75056', '69123', '13055', '31555', '44109', '35238', '17300']  # information : mesures.md
# Tâche 0c (plan ; docs/specs/2026-11-27-vie-locale/mesures.md).
CARREAUX_LIGNES = 2342797  # lignes de l'extrait (tâche 0a)
# D11, H220 : les 4 communes du Cantal rétablies le 01/01/2025, absentes des classeurs → Neussargues en Pinatelle.
RECALEES = {'15031': '15141', '15035': '15141', '15047': '15141', '15171': '15141'}
# Rang parmi les Français, généralistes tous âges (mesures.md) : la fonction de rang doit les rendre à 0,1 près.
RANGS_TOUS_AGES = {
    '74056': '97.2', '33063': '96.8', '17300': '94.6', '75056': '89.5', '13055': '86.1', '44109': '76.1', '69123': '74.0',
    '31555': '69.9', '85194': '66.0', '76351': '52.0', '32013': '48.5', '48095': '30.6', '06163': '14.5', '05157': '3.4',
}
TOLERANCE_RANG = Fraction(1, 10)
# Note de culture « présence seule » des 7 communes connues (mesures.md) : un plancher attendu de la note en temps.
CULTURE_PRESENCE = {'76351': 100, '33063': 100, '32013': 95, '48095': 95, '85194': 75, '74056': 70, '05157': 25}
SANS_NOTE_MAX = 50  # condition d'arrêt : communes habitées sans note de culture, ou de soins
LIMITE_BROTLI = 250_000  # H224 : 250 Ko en brotli -q 3 (compression de l'hébergeur)
BROTLI = '/opt/homebrew/bin/brotli'
MODE_TEST = '--communes' in sys.argv  # la sortie standard reste du JSON

getcontext().prec = 60  # sommes de populations décimales : exactes, loin de la précision par défaut (28 chiffres)


def check(cond, msg, muet=False):
    """Contrôle : affiché, arrêt s'il échoue ; `muet` : affiché seulement s'il échoue."""
    if cond and muet:
        return
    print(('  ok   ' if cond else '  ÉCHEC ') + msg, file=sys.stderr if MODE_TEST else sys.stdout)
    if not cond:
        raise SystemExit(1)


def lecteur_csv(texte, colonnes, quoi):
    """Lecteur d'un fichier de l'Insee (séparateur « ; ») et la place de chaque colonne demandée ; None si absente."""
    lecteur = csv.reader(texte, delimiter=';')
    tete = next(lecteur)
    check(len(tete) == len(set(tete)), f'{quoi} : aucun titre de colonne en double', muet=True)
    return lecteur, [tete.index(c) if c in tete else None for c in colonnes]


def lire_equipements(texte, arrondissements):
    """H214, R65 : lit des lignes au format de BPE25.csv. Renvoie, par commune de la carte (arrondissements rattachés par
    la table `arrondissements`, départements 97x écartés) : `sortes` = les sortes de R65 présentes, `restaurants` = le
    nombre d'A504 en 5610A ; et `communes` (toutes celles qui ont un équipement), `lignes`, `outre_mer`, `annees`."""
    lecteur, (i_com, i_dep, i_type, i_resto, i_an) = lecteur_csv(
        texte, ['DEPCOM', 'DEP', 'TYPEQU', 'TYPERESTO', 'AN'], 'base des équipements')
    check(None not in (i_com, i_dep, i_type, i_resto), 'base des équipements : colonnes DEPCOM, DEP, TYPEQU, TYPERESTO',
          muet=True)
    sortes, restaurants, communes, annees = {}, {}, set(), set()
    lignes = outre_mer = 0
    for row in lecteur:
        lignes += 1
        if i_an is not None:
            annees.add(row[i_an])
        if row[i_dep].startswith('97'):
            outre_mer += 1
            continue
        code = row[i_com]
        code = arrondissements.get(code, code)
        communes.add(code)
        sorte = row[i_type]
        if sorte in SORTES_LUES:
            sortes.setdefault(code, set()).add(sorte)
        elif sorte == RESTAURANT and row[i_resto] == TRADITIONNEL:
            restaurants[code] = restaurants.get(code, 0) + 1
    return {'sortes': sortes, 'restaurants': restaurants, 'communes': communes, 'lignes': lignes,
            'outre_mer': outre_mer, 'annees': annees}


def note(presentes, table):
    """R65, D4 : somme des poids des sortes de `table` dont au moins un code est dans `presentes` (une sorte compte une
    fois)."""
    return sum(poids for _, poids, types in table if any(t in presentes for t in types))


def valeurs_equipements(population, presentes, restaurants):
    """R65 : commerces, restaurants et services d'une commune ; population 0 → pas de chiffre pour les trois."""
    if population == 0:
        return {'commerces': None, 'restaurants': None, 'services': None}
    return {'commerces': note(presentes, COMMERCES), 'restaurants': restaurants, 'services': note(presentes, SERVICES)}


def annees(age):
    """H218 : `Y0` à `Y99` → 0 à 99 ; `Y_GE100` → 100 ; toute autre modalité (dont `_T`) → None, hors compte."""
    if age == CENT_ANS_OU_PLUS:
        return 100
    if len(age) in (2, 3) and age[0] == 'Y' and age[1:].isdigit():
        return int(age[1:])
    return None


def lire_ages(texte):
    """R67, H218 : lit des lignes au format du fichier du recensement. Renvoie `sommes` = {commune: [Σ âge × population,
    Σ population]} sur les lignes COM, SEX _T, âges de 0 à 100 ans ou plus ; et, pour les contrôles, `totaux` (ligne AGE
    _T de chaque commune), `mesures` (valeurs de RP_MEASURE, si la colonne existe), `autres_ages`, `lignes`."""
    lecteur, (i_geo, i_objet, i_age, i_sexe, i_valeur, i_mesure) = lecteur_csv(
        texte, ['GEO', 'GEO_OBJECT', 'AGE', 'SEX', 'OBS_VALUE', 'RP_MEASURE'], 'recensement')
    check(None not in (i_geo, i_objet, i_age, i_sexe, i_valeur), 'recensement : colonnes GEO, GEO_OBJECT, AGE, SEX, OBS_VALUE',
          muet=True)
    sommes, totaux, mesures, autres_ages = {}, {}, set(), set()
    lignes = 0
    for row in lecteur:
        lignes += 1
        if row[i_objet] != 'COM' or row[i_sexe] != '_T':
            continue
        if i_mesure is not None:
            mesures.add(row[i_mesure])
        try:
            population = Decimal(row[i_valeur])
        except InvalidOperation:
            check(False, f'recensement : population « {row[i_valeur]} » de la commune {row[i_geo]}, âge {row[i_age]}')
        check(population >= 0, f'recensement : population négative, commune {row[i_geo]}', muet=True)
        age = annees(row[i_age])
        if age is None:
            if row[i_age] == '_T':
                totaux[row[i_geo]] = population
            else:
                autres_ages.add(row[i_age])
            continue
        somme = sommes.setdefault(row[i_geo], [Decimal(0), Decimal(0)])
        somme[0] += age * population
        somme[1] += population
    return {'sommes': sommes, 'totaux': totaux, 'mesures': mesures, 'autres_ages': autres_ages, 'lignes': lignes}


def dixiemes(somme_ages, population):
    """R67, H215 : âge moyen en dixièmes d'année entiers, arrondi une seule fois, moitié vers le haut (calcul exact) ;
    population 0 → None."""
    if population == 0:
        return None
    exact = Fraction(somme_ages) * 10 / Fraction(population)
    return (2 * exact.numerator + exact.denominator) // (2 * exact.denominator)


def lire_temps(texte):
    """R66, R52 de services : lit des lignes au format de vie-locale-carreaux.csv (séparateur « , »). Chaque ligne est
    une part de population d'un carreau (les parts par IRIS s'additionnent ; `iris` et `idSrc` ne sont pas lus) ; les
    arrondissements vont à leur ville. Renvoie `temps` = {code de la carte: {sorte: minutes arrondies | None}} (une
    commune est résumée dès que ses lignes sont lues, elles se suivent, sauf les arrondissements, réunis à la fin),
    `avec_temps` = {sorte: lignes qui ont un temps}, `sans_temps` = les sortes qui n'en ont aucune (H216 : colonne vide ou
    absente), `lignes`."""
    lecteur = csv.reader(texte)
    tete = next(lecteur)
    check(len(tete) == len(set(tete)) and 'depcom' in tete and 'pop' in tete,
          f'extrait des temps : colonnes depcom et pop, aucun titre en double ({tete})', muet=True)
    i_dep, i_pop = tete.index('depcom'), tete.index('pop')
    colonnes = [(sorte, [tete.index(t) for t in types if t in tete]) for sorte, _, types, _ in EN_TEMPS]
    avec_temps = {sorte: 0 for sorte, _ in colonnes}
    temps, en_cours, precedent = {}, {}, None
    memo_duree, memo_pop = {}, {}
    lignes = 0

    def resumer(commune):
        return {sorte: arrondi(mediane(parts)) for sorte, parts in commune.items()}

    for row in lecteur:
        lignes += 1
        code = code_carte(row[i_dep])
        texte_pop = row[i_pop]
        pop = memo_pop.get(texte_pop)
        if pop is None:
            pop = memo_pop[texte_pop] = fixe(texte_pop, DEC_POP)
        if code != precedent and precedent in en_cours and precedent not in PLM:
            temps[precedent] = resumer(en_cours.pop(precedent))
        precedent = code
        if code not in en_cours:
            check(code not in temps, f'les lignes de la commune {code} se suivent dans l\'extrait des temps', muet=True)
            en_cours[code] = {sorte: [] for sorte, _ in colonnes}
            temps[code] = None  # place dans l'ordre du fichier
        commune = en_cours[code]
        for sorte, indices in colonnes:
            durees = []
            for i in indices:
                v = row[i]
                if v == '':
                    continue
                d = memo_duree.get(v)
                if d is None:
                    d = memo_duree[v] = fixe(v, DEC_DUREE)
                durees.append(d)
            duree = plus_petit(durees)
            if duree is not None:
                avec_temps[sorte] += 1
            commune[sorte].append((duree, pop))
    for code, commune in en_cours.items():
        temps[code] = resumer(commune)
    return {'temps': temps, 'avec_temps': avec_temps, 'sans_temps': {s for s, n in avec_temps.items() if n == 0},
            'lignes': lignes}


def coefficient(minutes, grille):
    """R66 : part des points gardée pour un temps arrondi, d'après les paliers de `grille` ; sans temps, ou au-delà du
    dernier palier : 0."""
    if minutes is not None:
        for plafond, part in grille:
            if minutes <= plafond:
                return part
    return Fraction(0)


def points_temps(table, temps, presentes, sans_temps):
    """R66, D6 : Σ poids × coefficient du temps arrondi de la commune (`temps` = {sorte: minutes | None}), non arrondi.
    Une sorte « sans temps » chez l'Insee (`sans_temps`, H216) donne tous ses points si l'un de ses codes est dans
    `presentes` (les sortes de la base des équipements présentes dans la commune). None (pas de chiffre) si aucune des
    sortes à temps n'a de temps pour cette commune, quelle que soit la présence."""
    a_temps = [sorte for sorte, _, _, _ in table if sorte not in sans_temps]
    if a_temps and all(temps.get(sorte) is None for sorte in a_temps):
        return None
    total = Fraction(0)
    for sorte, poids, types, grille in table:
        if sorte in sans_temps:
            total += poids if any(t in presentes for t in types) else 0
        else:
            total += poids * coefficient(temps.get(sorte), grille)
    return total


def entier(note):
    """H215 : une note exacte (fraction) arrondie une seule fois à l'entier, moitié vers le haut ; None reste None."""
    return None if note is None else (2 * note.numerator + note.denominator) // (2 * note.denominator)


def nombre(texte, quoi):
    """Un nombre d'un classeur de la Drees, écrit en flottant long (« 5214.9999999999918 ») → fraction exacte ; une
    cellule vide → None ; autre chose : arrêt."""
    texte = (texte or '').strip()
    if texte == '':
        return None
    try:
        valeur = Decimal(texte)
    except InvalidOperation:
        check(False, f'{quoi} : « {texte} » n\'est pas un nombre')
    check(valeur.is_finite() and valeur >= 0, f'{quoi} : « {texte} » est un nombre positif', muet=True)
    return Fraction(valeur)


def lignes_csv(texte):
    """Mode de test : un classeur de la Drees en CSV (séparateur « ; ») → les lignes de sa feuille comme les rend
    `feuille_xlsx` : {lettre de colonne: valeur}, cellules vides et lignes vides absentes."""
    return [{chr(ord('A') + i): v for i, v in enumerate(row) if v != ''} for row in csv.reader(texte, delimiter=';') if row]


def lire_apl(lignes, quoi, tous_ages=False):
    """H217, H220 : `lignes` = la feuille « APL 2024 » d'un classeur de la Drees (`feuille_xlsx`, qui ne garde pas les
    numéros de ligne). L'en-tête est la ligne qui porte « Code commune INSEE » ; les colonnes sont repérées par leur titre,
    espaces de bord retirées : l'APL = le titre qui commence par « APL aux » (s'il y en a plusieurs, généralistes : celui
    qui contient « 65 ans ou moins » ; `tous_ages` : celui qui n'a pas « ans ou moins », pour le contrôle de la fonction
    de rang), la population standardisée, « Population totale 2022 » ; un titre absent ou en double arrête le script. La
    ligne d'unités (sans code) et l'outre-mer (97x) sont écartés. Renvoie {code: (APL | None, population standardisée,
    population totale)} en fractions exactes, et le titre de la colonne d'APL lue."""
    i_tete = next((i for i, r in enumerate(lignes) if 'Code commune INSEE' in [v.strip() for v in r.values()]), None)
    check(i_tete is not None, f'{quoi} : une ligne d\'en-tête avec « Code commune INSEE »', muet=True)
    tete = {lettre: titre.strip() for lettre, titre in lignes[i_tete].items()}
    titres = list(tete.values())
    check(len(titres) == len(set(titres)), f'{quoi} : aucun titre de colonne en double ({titres})', muet=True)

    def colonne(nom, test):
        trouvees = [lettre for lettre, titre in tete.items() if test(titre)]
        check(len(trouvees) == 1, f'{quoi} : une colonne « {nom} » et une seule ({len(trouvees)} parmi {titres})', muet=True)
        return trouvees[0]

    apl_aux = [t for t in titres if t.startswith('APL aux')]
    if tous_ages:
        col_apl = colonne('APL aux …, tous âges', lambda t: t.startswith('APL aux') and 'ans ou moins' not in t)
    elif len(apl_aux) > 1:
        col_apl = colonne('APL aux … de 65 ans ou moins', lambda t: t.startswith('APL aux') and '65 ans ou moins' in t)
    else:
        col_apl = colonne('APL aux …', lambda t: t.startswith('APL aux'))
    col_code = colonne('Code commune INSEE', lambda t: t == 'Code commune INSEE')
    col_std = colonne('Population standardisée …', lambda t: t.startswith('Population standardisée'))
    col_tot = colonne('Population totale 2022', lambda t: t == 'Population totale 2022')
    apl = {}
    for r in lignes[i_tete + 1:]:
        code = (r.get(col_code) or '').strip()
        if code == '' or code.startswith('97'):  # ligne d'unités ; outre-mer
            continue
        check(code not in apl, f'{quoi} : une seule ligne pour la commune {code}', muet=True)
        valeur = nombre(r.get(col_apl), f'{quoi}, APL de {code}')
        standardisee = nombre(r.get(col_std), f'{quoi}, population standardisée de {code}')
        totale = nombre(r.get(col_tot), f'{quoi}, population totale de {code}')
        check(valeur is None or (standardisee is not None and totale is not None),
              f'{quoi} : la commune {code} a une APL et ses deux populations', muet=True)
        apl[code] = (valeur, standardisee, totale)
    return apl, tete[col_apl]


def lire_origines(texte):
    """D11 : lit des lignes au format de v_mvt_commune_2025.csv. Renvoie {commune rétablie: commune dont elle est issue}
    d'après les mouvements de type 21 (rétablissement) de commune à commune ; la ligne d'une commune vers elle-même
    (15141, qui change de nom en perdant ses quatre communes) n'est pas un recalage ; le mouvement le plus récent
    l'emporte."""
    lecteur = csv.DictReader(texte)
    attendues = ['MOD', 'DATE_EFF', 'TYPECOM_AV', 'COM_AV', 'TYPECOM_AP', 'COM_AP']
    check(all(c in (lecteur.fieldnames or []) for c in attendues), f'mouvements du COG : colonnes {attendues}', muet=True)
    return {r['COM_AP']: r['COM_AV'] for r in sorted(lecteur, key=lambda r: r['DATE_EFF'])
            if r['MOD'] == '21' and r['TYPECOM_AV'] == 'COM' and r['TYPECOM_AP'] == 'COM' and r['COM_AV'] != r['COM_AP']}


def rangs(apl, codes, populations, arrondissements, origines, quoi):
    """H217 : le rang parmi les Français de chaque commune de `codes` pour une profession ({code: fraction de 0 à 100,
    non arrondie | None}) : la part de la population totale des communes d'APL strictement inférieure. `apl` =
    `lire_apl`. Comptent les lignes d'une commune habitée de la carte et celles des arrondissements (`arrondissements`),
    réunis en leur ville : APL = moyenne pondérée par la population standardisée, population totale = leur somme ; la
    ligne d'une ville entière est ignorée. Une valeur vide n'a pas de rang et sa population ne compte pas ; une commune
    de population 0 n'est pas lue (R66). D11 : une commune habitée absente du classeur reprend l'APL et le rang de la
    commune dont elle est issue (`origines`), sans ajouter sa population ; sans mouvement : arrêt, avec son code.
    Renvoie aussi `recalees` = {commune: origine} et `vides` = les communes lues dont la valeur est vide."""
    villes = set(arrondissements.values())
    connues = set(codes)
    lues, parts = {}, {}  # lues : code de la carte → (APL | None, population totale) ; parts : ville → ses arrondissements
    for code, (valeur, standardisee, totale) in apl.items():
        if code in arrondissements:
            parts.setdefault(arrondissements[code], []).append((valeur, standardisee, totale))
        elif code in connues and code not in villes and populations[code] > 0:
            lues[code] = (valeur, totale)
    for ville, lignes in parts.items():
        if ville not in connues or populations[ville] == 0:
            continue
        poids = sum(s for v, s, _ in lignes if v is not None)
        if any(v is None for v, _, _ in lignes) or poids == 0:
            lues[ville] = (None, None)
        else:
            lues[ville] = (sum(v * s for v, s, _ in lignes) / poids, sum(t for _, _, t in lignes))
    classees = sorted((valeur, code) for code, (valeur, _) in lues.items() if valeur is not None)
    total = sum(lues[code][1] for _, code in classees)
    rang, cumul, i = {}, Fraction(0), 0
    while i < len(classees):
        j = i
        while j < len(classees) and classees[j][0] == classees[i][0]:  # à égalité : aucune ne compte pour l'autre
            j += 1
        for _, code in classees[i:j]:
            rang[code] = 100 * cumul / total
        cumul += sum(lues[code][1] for _, code in classees[i:j])
        i = j
    sortie, recalees = {}, {}
    for code in codes:
        if populations[code] == 0:
            sortie[code] = None
        elif code in lues:
            sortie[code] = rang.get(code)
        else:
            origine = origines.get(code)
            check(origine in lues, f'{quoi} : la commune habitée {code} est dans le classeur de la Drees, ou issue d\'une '
                  f'commune qui y est (mouvement de type 21 du COG, D11 ; origine trouvée : {origine})', muet=True)
            sortie[code] = rang.get(origine)
            recalees[code] = origine
    return {'rangs': sortie, 'recalees': recalees, 'vides': sorted(c for c, (v, _) in lues.items() if v is None),
            'apl': {c: v for c, (v, _) in lues.items()}, 'total': total}


def parts_soins(rangs_commune, temps, presentes, sans_temps):
    """R66, D7 : les deux moitiés de la note de soins d'une commune, non arrondies : (Σ poids × rang ÷ 100 sur les quatre
    professions, Σ poids × coefficient du temps) ; `rangs_commune` = {profession: rang | None}. None (pas de chiffre) si
    l'une des quatre APL manque, ou si aucune sorte de soins n'a de temps."""
    if any(rangs_commune[profession] is None for profession, _, _ in PROFESSIONS):
        return None
    en_temps = points_temps(SOINS, temps, presentes, sans_temps)
    if en_temps is None:
        return None
    return sum(poids * rangs_commune[profession] / 100 for profession, poids, _ in PROFESSIONS), en_temps


def calculer(codes, populations, equipements=None, ages=None, temps=None, apl=None):
    """Les valeurs de chaque commune ({réglage: {code: entier | None}}), l'âge moyen de l'ensemble, et les deux moitiés
    non arrondies de chaque note de soins ({code: (APL, temps)}, pour les contrôles). `equipements` =
    `lire_equipements`, `ages` = `lire_ages`, `temps` = `lire_temps`, `apl` = {profession: `rangs`} ; une source non
    donnée laisse ses colonnes à None (la culture demande les temps ; les soins, les temps et les classeurs)."""
    valeurs = {r: dict.fromkeys(codes) for r in REGLAGES}
    age_france = None
    moities = {}
    if temps is not None:
        hors = sorted(set(temps['temps']) - set(codes))
        check(not hors, f'communes de l\'extrait des temps toutes sur la carte (hors carte : {hors[:10]})', muet=MODE_TEST)
        presence = equipements['sortes'] if equipements is not None else {}
        for c in codes:
            if populations[c] == 0:  # R66 : pas de chiffre, sans lire ni les temps ni la Drees
                continue
            de_la_commune = temps['temps'].get(c, {})
            presentes = presence.get(c, ())
            valeurs['culture'][c] = entier(points_temps(CULTURE, de_la_commune, presentes, temps['sans_temps']))
            if apl is not None:
                parts = parts_soins({p: apl[p]['rangs'][c] for p, _, _ in PROFESSIONS}, de_la_commune, presentes,
                                    temps['sans_temps'])
                if parts is not None:
                    moities[c] = parts
                    valeurs['soins'][c] = entier(parts[0] + parts[1])
    if equipements is not None:
        hors = sorted(equipements['communes'] - set(codes))
        check(not hors, f'équipements de métropole tous dans une commune de la carte (hors carte : {hors[:10]})',
              muet=MODE_TEST)
        for c in codes:
            v = valeurs_equipements(populations[c], equipements['sortes'].get(c, ()), equipements['restaurants'].get(c, 0))
            for r, x in v.items():
                valeurs[r][c] = x
    if ages is not None:
        total_ages = total_population = Decimal(0)
        for c in codes:
            if populations[c] == 0 or c not in ages['sommes']:  # R67 : population 0, ou aucune ligne COM
                continue
            somme, population = ages['sommes'][c]
            valeurs['age'][c] = dixiemes(somme, population)
            total_ages += somme
            total_population += population
        age_france = dixiemes(total_ages, total_population)  # H218 : toutes les communes habitées réunies
    return valeurs, age_france, moities


def rangs_des_professions(classeurs, codes, populations, arrondissements, origines):
    """Les quatre professions de R66 : {profession: `rangs`} ; `classeurs` = {profession: lignes de sa feuille}."""
    sortie = {}
    for profession, _, _ in PROFESSIONS:
        apl, titre = lire_apl(classeurs[profession], profession)
        sortie[profession] = rangs(apl, codes, populations, arrondissements, origines, profession)
        sortie[profession].update(titre=titre, lignes=len(apl))
    return sortie


def lire_retraits(chemin, codes):
    """H228 : les (code, réglage) de la table des retraits ; une ligne sans preuve, de commune ou de réglage inconnus
    arrête le script."""
    with open(chemin, encoding='utf-8', newline='') as f:
        lecteur = csv.DictReader(f)
        check(lecteur.fieldnames == ['code', 'reglage', 'preuve'], f'{os.path.basename(chemin)} : colonnes {lecteur.fieldnames}')
        retraits = []
        for r in lecteur:
            check(r['code'] in codes and r['reglage'] in REGLAGES and (r['preuve'] or '').strip() != '',
                  f'{os.path.basename(chemin)} : retrait {r} (commune de la carte, réglage connu, preuve écrite)', muet=True)
            retraits.append((r['code'], r['reglage']))
    return retraits


def retirer(valeurs, retraits):
    """H228 : chaque (code, réglage) retiré devient « pas de chiffre »."""
    for code, reglage in retraits:
        valeurs[reglage][code] = None


def fichier(codes, valeurs, age_france):
    """Le fichier servi (plan, « Le fichier de la vie locale ») : clés dans l'ordre, valeurs dans l'ordre de `codes`."""
    return {'codes': codes, **{r: [valeurs[r][c] for c in codes] for r in REGLAGES}, 'age_france': age_france}


def ecrire(sortie):
    return json.dumps(sortie, ensure_ascii=False, separators=(',', ':'))


def option(nom):
    return sys.argv[sys.argv.index(nom) + 1] if nom in sys.argv else None


def mode_test():
    """AC-11 à AC-14, H228 : le calcul sur des extraits, par le même chemin que les vrais fichiers."""
    communes = json.load(open(option('--communes'), encoding='utf-8'))
    populations = communes['populations']
    arrondissements = communes.get('arrondissements', {})
    codes = list(populations)
    equipements = ages = temps = apl = None
    if option('--extrait-equipements'):
        with open(option('--extrait-equipements'), encoding='utf-8', newline='') as f:
            equipements = lire_equipements(f, arrondissements)
    if option('--extrait-ages'):
        with open(option('--extrait-ages'), encoding='utf-8', newline='') as f:
            ages = lire_ages(f)
    if option('--extrait-temps'):
        with open(option('--extrait-temps'), encoding='utf-8', newline='') as f:
            temps = lire_temps(f)
    if option('--extrait-apl'):
        dossier = option('--extrait-apl')
        classeurs = {}
        for profession, _, classeur in PROFESSIONS:
            with open(os.path.join(dossier, classeur + '.csv'), encoding='utf-8', newline='') as f:
                classeurs[profession] = lignes_csv(f)
        with open(os.path.join(dossier, 'mouvements.csv'), encoding='utf-8', newline='') as f:
            origines = lire_origines(f)
        apl = rangs_des_professions(classeurs, codes, populations, arrondissements, origines)
    if '--rangs' in sys.argv:
        check(apl is not None, '--rangs va avec --extrait-apl', muet=True)
        print(json.dumps({p: {c: None if r is None else float(r) for c, r in apl[p]['rangs'].items()}
                          for p, _, _ in PROFESSIONS}))
        return
    valeurs, age_france, _ = calculer(codes, populations, equipements, ages, temps, apl)
    if option('--retraits'):
        retirer(valeurs, lire_retraits(option('--retraits'), set(codes)))
    print(ecrire(fichier(codes, valeurs, age_france)))


def sha256(path):
    sha = hashlib.sha256()
    with open(path, 'rb') as f:
        while chunk := f.read(1 << 20):
            sha.update(chunk)
    return sha.hexdigest()


def ouvrir(nom_zip, nom_csv):
    """Un fichier d'un zip de data-raw/, lu en continu (rien n'est extrait sur le disque)."""
    z = zipfile.ZipFile(os.path.join(RAW, nom_zip))
    check(nom_csv in z.namelist(), f'{nom_zip} contient {nom_csv} ({z.namelist()})')
    return io.TextIOWrapper(z.open(nom_csv), encoding='utf-8', newline='')


def comptes(colonne, seuils, sous=False):
    """Communes sans chiffre, à 0, et au moins égales à chaque seuil (`sous` : strictement sous chaque seuil)."""
    avec = [v for v in colonne if v is not None]
    sortie = {'sans chiffre': len(colonne) - len(avec)}
    if not sous:
        sortie['à 0'] = sum(1 for v in avec if v == 0)
    for s in seuils:
        sortie[f'< {s}' if sous else f'≥ {s}'] = sum(1 for v in avec if (v < s if sous else v >= s))
    return sortie


def en_annees(d):
    return 'pas de chiffre' if d is None else f'{d // 10},{d % 10}'


def en_decimales(fraction, decimales):
    """Pour l'affichage seulement (les calculs restent en fractions exactes)."""
    return 'pas de valeur' if fraction is None else f'{float(fraction):.{decimales}f}'


def main():
    if MODE_TEST:
        mode_test()
        return
    check(not any(o in sys.argv for o in ('--extrait-equipements', '--extrait-ages', '--retraits')),
          'les options des extraits et des retraits vont avec --communes (mode de test)', muet=True)

    print('Fichiers de la tâche 0a')
    for nom, attendu in FICHIERS.items():
        s = sha256(os.path.join(RAW, nom))
        check(s == attendu, f'{nom} : sha256 {s}')

    carte = json.load(open(os.path.join(OUT, 'communes.json'), encoding='utf-8'))
    ch = carte['champs']
    codes = [r[0] for r in carte['communes']]
    nom = {r[0]: r[ch.index('nom')] for r in carte['communes']}
    pop = {r[0]: r[ch.index('population')] for r in carte['communes']}
    print('Communes de la carte')
    check(len(codes) == len(set(codes)) == ATTENDU['communes'], f"{len(codes)} communes, codes distincts (attendu {ATTENDU['communes']})")
    check(sorted(c for c in codes if pop[c] == 0) == POP_0, f'population 0 : {[c for c in codes if pop[c] == 0]}')
    check(all(isinstance(pop[c], int) and pop[c] >= 0 for c in codes), 'une population entière pour chaque commune')
    check(not set(ARRONDISSEMENTS) & set(codes) and set(ARRONDISSEMENTS.values()) <= set(codes),
          f'{len(ARRONDISSEMENTS)} arrondissements hors de la carte, rattachés à Paris, Lyon, Marseille (75056, 69123, 13055)')
    for titre, table in (('commerces', COMMERCES), ('services', SERVICES)):
        types = [t for _, _, ts in table for t in ts]
        check(sum(p for _, p, _ in table) == 100 and len(types) == len(set(types)),
              f'poids des {titre} : total 100, {len(table)} sortes, {len(types)} codes distincts')

    print(f'Base des équipements 2025 ({BPE_CSV})')
    with ouvrir(BPE, BPE_CSV) as f:
        equipements = lire_equipements(f, ARRONDISSEMENTS)
    check(equipements['lignes'] == ATTENDU['equipements'] and equipements['annees'] == {'2025'},
          f"{equipements['lignes']} équipements (attendu {ATTENDU['equipements']}, H219), années {sorted(equipements['annees'])}")
    print(f"  outre-mer écarté : {equipements['outre_mer']} équipements ; communes de métropole avec au moins un équipement : {len(equipements['communes'])}")

    print(f'Recensement 2023 ({RP_CSV})')
    with ouvrir(RP, RP_CSV) as f:
        ages = lire_ages(f)
    print(f"  {ages['lignes']} lignes lues ; {len(ages['sommes'])} codes de commune (lignes COM, SEX _T) ; autres modalités d'âge, hors compte : {sorted(ages['autres_ages'])}")
    check(ages['mesures'] == {'POP'}, f"une seule mesure dans RP_MEASURE (colonne non filtrée, H218) : {sorted(ages['mesures'])}")
    absentes = [c for c in codes if c not in ages['sommes']]
    check(not absentes, f'les {len(codes)} communes de la carte ont leurs lignes COM (absentes : {absentes[:10]}, H218)')
    ecart = max(abs(ages['sommes'][c][1] - ages['totaux'].get(c, Decimal(-1))) for c in codes)
    check(ecart < Decimal('0.01'),
          f'pour chaque commune, Σ des populations par âge = sa ligne AGE _T (plus grand écart : {ecart} habitant)')
    habitees_sans_age = [c for c in codes if pop[c] > 0 and ages['sommes'][c][1] == 0]
    check(not habitees_sans_age, f'aucune commune habitée de la carte sans habitant au recensement ({habitees_sans_age[:10]})')

    print(f'Temps de culture et de soins ({CARREAUX})')
    check(sum(p for _, p, _, _ in CULTURE) == 100 and sum(p for _, p, _, _ in SOINS) == 50
          and sum(p for _, p, _ in PROFESSIONS) == 50 and len({t for _, _, ts, _ in EN_TEMPS for t in ts}) == 18,
          'poids : culture 100 ; soins 50 en temps et 50 en APL ; 18 sortes en temps, codes distincts')
    with gzip.open(os.path.join(RAW, CARREAUX), 'rt', encoding='utf-8', newline='') as f:
        temps = lire_temps(f)
    check(temps['lignes'] == CARREAUX_LIGNES, f"{temps['lignes']} lignes (attendu {CARREAUX_LIGNES}, tâche 0a)")
    print('  lignes avec un temps, par sorte : '
          + ' ; '.join(f"{sorte} {temps['avec_temps'][sorte]}" for sorte, _, _, _ in EN_TEMPS))
    check(not temps['sans_temps'],
          f"aucune sorte « sans temps » chez l'Insee (H216, tâche 0a) : rien n'est compté par présence ({sorted(temps['sans_temps'])})")
    print(f"  {len(temps['temps'])} communes de la carte avec au moins une ligne ; sans aucune ligne : "
          f"{[(c, nom[c]) for c in codes if c not in temps['temps']]}")

    print(f'APL de la Drees, feuille « {FEUILLE_APL} » des quatre classeurs (H217, H220)')
    with open(os.path.join(RAW, MVT), encoding='utf-8', newline='') as f:
        origines = lire_origines(f)
    feuilles = {p: feuille_xlsx(os.path.join(RAW, 'drees-apl', classeur + '.xlsx'), FEUILLE_APL)
                for p, _, classeur in PROFESSIONS}
    apl = rangs_des_professions(feuilles, codes, pop, ARRONDISSEMENTS, origines)
    for p, poids, classeur in PROFESSIONS:
        a = apl[p]
        print(f"  {classeur}.xlsx ({poids} points) : colonne « {a['titre']} » ; {a['lignes']} lignes hors outre-mer ; "
              f"{sum(1 for r in a['rangs'].values() if r is not None)} communes de la carte avec un rang ; valeurs vides : "
              f"{a['vides']} ; population totale classée : {float(a['total']):.0f}")
        check(a['recalees'] == RECALEES,
              f"{p} : communes habitées absentes du classeur, recalées sur leur commune d'origine (D11) : {a['recalees']}")
    check(apl['generalistes']['titre'] == 'APL aux médecins généralistes de 65 ans ou moins',
          'généralistes : la colonne lue est celle des 65 ans ou moins (D7)')

    print('Fonction de rang, prouvée sur la colonne « APL aux médecins généralistes », tous âges (mesures.md, à 0,1 près)')
    tous_ages, titre = lire_apl(feuilles['generalistes'], 'généralistes, tous âges', tous_ages=True)
    check(titre == 'APL aux médecins généralistes', f'colonne lue : « {titre} »')
    rangs_tous_ages = rangs(tous_ages, codes, pop, ARRONDISSEMENTS, origines, 'généralistes, tous âges')
    for c, attendu in RANGS_TOUS_AGES.items():
        r = rangs_tous_ages['rangs'][c]
        check(abs(r - Fraction(attendu)) <= TOLERANCE_RANG,
              f"{nom[c]} ({c}) : rang {float(r):.2f} (mesures.md : {attendu}), APL {float(rangs_tous_ages['apl'][c]):.2f}")

    print('Calcul (R65, R66, R67)')
    valeurs, age_france, moities = calculer(codes, pop, equipements, ages, temps, apl)
    retraits = lire_retraits(RETRAITS, set(codes))
    retirer(valeurs, retraits)
    print(f'  retraits (H228, vie-locale-retraits.csv) : {len(retraits)} {retraits}')

    contenu = ecrire(fichier(codes, valeurs, age_france)).encode('utf-8')
    chemin = os.path.join(OUT, 'vie-locale.json')
    with open(chemin, 'wb') as f:
        f.write(contenu)

    print('Fichier servi, relu (public/data/vie-locale.json)')
    relu = json.load(open(chemin, encoding='utf-8'))
    check(list(relu) == ['codes', *REGLAGES, 'age_france'] and relu['codes'] == codes
          and all(len(relu[r]) == len(codes) for r in REGLAGES),
          f'{len(relu["codes"])} codes dans l\'ordre de communes.json, {len(REGLAGES)} colonnes de {len(codes)} valeurs ({", ".join(REGLAGES)})')
    check(all(v is None or (type(v) is int and v >= 0) for r in REGLAGES for v in relu[r]), 'chaque valeur : un entier positif ou null')
    servi = {r: dict(zip(codes, relu[r])) for r in REGLAGES}
    check(servi == valeurs and relu['age_france'] == age_france, 'chaque valeur relue égale à la valeur calculée')
    check(all(0 <= v <= 100 for r in ('commerces', 'services') for v in relu[r] if v is not None), 'notes de commerces et de services entre 0 et 100')
    check(all(servi[r][c] is None for r in REGLAGES for c in POP_0), 'les 6 villages sans habitant : six « pas de chiffre »')
    calculees = ['commerces', 'restaurants', 'services', 'age']
    retires = set(retraits)
    sans = [(c, r) for r in calculees for c in codes if servi[r][c] is None and c not in POP_0 and (c, r) not in retires]
    check(not sans, f'commerces, restaurants, services et âge : une valeur pour chaque commune habitée, hors retraits ({sans[:10]})')
    check(all(0 <= v <= 100 for r in ('culture', 'soins') for v in relu[r] if v is not None), 'notes de culture et de soins entre 0 et 100')
    check(all(0 <= a <= 50 and 0 <= t <= 50 for a, t in moities.values()),
          f"soins : part d'APL entre 0 et 50 (de {float(min(a for a, _ in moities.values())):.2f} à "
          f"{float(max(a for a, _ in moities.values())):.2f}), part de temps entre 0 et 50 (de "
          f"{float(min(t for _, t in moities.values())):.2f} à {float(max(t for _, t in moities.values())):.2f}), "
          f'{len(moities)} communes')
    for r in ('culture', 'soins'):
        sans_note = [c for c in codes if servi[r][c] is None and c not in POP_0 and (c, r) not in retires]
        check(len(sans_note) <= SANS_NOTE_MAX,
              f'{r} : {len(sans_note)} communes habitées sans note, hors retraits ({SANS_NOTE_MAX} au plus) : '
              f'{[(c, nom[c]) for c in sans_note]}')

    print('Comptes sur les valeurs servies (mesures.md, plan)')
    for r, seuils, sous in (('commerces', [30, 60, 75], False), ('services', [30, 60, 75], False),
                            ('restaurants', [1, 3, 10], False), ('age', [380, 420, 500], True)):
        lus = comptes(relu[r], seuils, sous)
        if r == 'restaurants':
            del lus['à 0']
        check(lus == ATTENDU[r], f'{r} : {lus}')
    check(relu['age_france'] == ATTENDU['age_france'], f"âge moyen des Français : {en_annees(relu['age_france'])} ans (age_france {relu['age_france']})")

    print('AC-20 : commerces, restaurants, services, âge')
    for c, attendu in AC20.items():
        lu = tuple(servi[r][c] for r in calculees)
        check(lu == attendu, f'{nom[c]} ({c}) : {lu[0]}, {lu[1]}, {lu[2]}, {en_annees(lu[3])} ans')
    check(all(servi['soins'][c] is not None for c in RECALEES),
          'AC-20 : les 4 communes du Cantal de H220 ont une note de soins : '
          + ', '.join(f"{nom[c]} ({c}) {servi['soins'][c]}" for c in RECALEES)
          + f" ; la commune dont elles sont issues, {nom['15141']} (15141) : {servi['soins']['15141']}")

    # Le plan attendait « au moins la présence seule, un temps ne peut que l'augmenter » : faux quand une sorte est dans
    # la commune mais à plus de 10 min pour la moitié de ses habitants (Bordeaux, conservatoire à 11 min : 75 % de ses
    # 5 points). Le contrôle : la présence seule recalculée ici est celle de mesures.md, et une note sous ce plancher
    # s'explique par de telles sortes, nommées (mesure-tache-0.md, tâche 0c).
    print('Culture des 7 communes connues, face à leur note « présence seule » de mesures.md')
    for c, plancher in CULTURE_PRESENCE.items():
        if (c, 'culture') in retires:
            print(f'  {nom[c]} ({c}) : culture retirée (vie-locale-retraits.csv), non contrôlée')
            continue
        presentes = equipements['sortes'].get(c, ())
        dans_la_commune = [(sorte, poids, grille) for sorte, poids, types, grille in CULTURE if any(t in presentes for t in types)]
        presence_seule = sum(poids for _, poids, _ in dans_la_commune)
        pertes = [(sorte, temps['temps'][c][sorte], poids * (1 - coefficient(temps['temps'][c][sorte], grille)))
                  for sorte, poids, grille in dans_la_commune if coefficient(temps['temps'][c][sorte], grille) < 1]
        explication = ('' if not pertes else ' ; dans la commune mais à plus de 10 min pour la moitié des habitants : '
                       + ', '.join(f'{sorte} à {minutes} min (−{en_decimales(perte, 2)} point)' for sorte, minutes, perte in pertes))
        check(presence_seule == plancher and (servi['culture'][c] >= plancher or pertes),
              f"{nom[c]} ({c}) : culture {servi['culture'][c]} ; présence seule {presence_seule} (mesures.md : {plancher}){explication} ; temps : "
              + ', '.join(f"{sorte} {temps['temps'][c][sorte]}" for sorte, _, _, _ in CULTURE))

    print('Culture et soins, comptes sur les valeurs servies (information)')
    for r in ('culture', 'soins'):
        avec = sorted(v for v in relu[r] if v is not None)
        print(f'  {r} : {comptes(relu[r], [30, 60, 75])} ; déciles des communes : '
              + ' ; '.join(str(avec[len(avec) * k // 10]) for k in range(1, 10)) + f' ; de {avec[0]} à {avec[-1]}')
    print(f"  culture à 0 : {[(c, nom[c]) for c in codes if servi['culture'][c] == 0]}")
    plus_basses = sorted((servi['soins'][c], c) for c in codes if servi['soins'][c] is not None)[:5]
    print(f'  soins, les 5 notes les plus basses : {[(c, nom[c], n) for n, c in plus_basses]}')
    print('Rangs parmi les Français, généralistes de 65 ans ou moins, dentistes, infirmiers, kinés (information)')
    for c in RANGS_TOUS_AGES:
        print(f'  {nom[c]} ({c}) : ' + ' ; '.join(en_decimales(apl[p]['rangs'][c], 1) for p, _, _ in PROFESSIONS)
              + f" ; APL des généralistes de 65 ans ou moins {en_decimales(apl['generalistes']['apl'][c], 2)}")
    print('Les six valeurs des 7 communes connues (information ; soins = part d\'APL + part de temps)')
    for c in AC20:
        a, t = moities.get(c, (Fraction(0), Fraction(0)))
        print(f"  {nom[c]} ({c}) : commerces {servi['commerces'][c]}, restaurants {servi['restaurants'][c]}, services "
              f"{servi['services'][c]}, culture {servi['culture'][c]}, soins {servi['soins'][c]} ({float(a):.2f} + {float(t):.2f}), "
              f"âge {en_annees(servi['age'][c])} ans ; temps de soins : "
              + ', '.join(f"{sorte} {temps['temps'][c][sorte]}" for sorte, _, _, _ in SOINS))

    print('Témoins de mesures.md (information)')
    for c in TEMOINS:
        print(f"  {nom[c]} ({c}) : commerces {servi['commerces'][c]}, restaurants {servi['restaurants'][c]}, services {servi['services'][c]}, âge {en_annees(servi['age'][c])} ans")
    for titre, table in (('commerces', COMMERCES), ('services', SERVICES)):
        print(f'Communes habitées avec au moins un équipement de la sorte, {titre} (information)')
        for sorte, poids, types in table:
            n = sum(1 for c in codes if pop[c] > 0 and any(t in equipements['sortes'].get(c, ()) for t in types))
            print(f"  {sorte} ({', '.join(types)}, {poids} points) : {n}")
    avec_age = sorted(v for v in relu['age'] if v is not None)
    print('Âge moyen servi, déciles des communes (information) : '
          + ' ; '.join(en_annees(avec_age[len(avec_age) * k // 10]) for k in range(1, 10)))
    print(f'  commune la plus jeune {en_annees(avec_age[0])} ans, la plus âgée {en_annees(avec_age[-1])} ans')

    print('Poids du fichier servi (H224)')
    brut = len(contenu)
    gz = len(subprocess.run(['gzip', '-9', '-c', chemin], capture_output=True, check=True).stdout)
    br = len(subprocess.run([BROTLI, '-c', '-q', '3', chemin], capture_output=True, check=True).stdout)
    print(f'  {brut} octets bruts ; {gz} octets en gzip -9')
    check(br <= LIMITE_BROTLI, f'{br} octets en brotli -q 3 ({LIMITE_BROTLI} au plus : 250 Ko, H224)')
    print(f'écrit : {os.path.relpath(chemin, ROOT)} ({brut} octets)')


if __name__ == '__main__':
    main()
