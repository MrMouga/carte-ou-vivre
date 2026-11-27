"""Vie locale de chaque commune de la carte (tranche vie-locale) : public/data/vie-locale.json.

Tâche 0b : commerces, restaurants, services de proximité (R65) et âge moyen (R67). Les colonnes `culture` et `soins`
(R66) sont à `null` partout jusqu'à la tâche 0c.

Sources (figées en tâche 0a : `python3 -I scripts/data/sources.py --vie-locale` ; empreintes ci-dessous, dans CLAUDE.md
et dans docs/plans/2026-11-27-vie-locale/mesure-tache-0.md), lues en continu depuis leur zip, sans rien extraire :
- data-raw/bpe-2025/BPE25.zip : base permanente des équipements 2025 (Insee, Licence Ouverte 2.0), `BPE25.csv`, une
  ligne par équipement ; colonnes lues : `DEPCOM` (commune, arrondissements de Paris, Lyon, Marseille tels quels), `DEP`,
  `TYPEQU` (sorte, H214), `TYPERESTO` (sorte de restaurant, pour A504) ;
- data-raw/rp-2023/DS_RP_TD_POPULATION_AGESEX_PRINC_2023_CSV_FR.zip : recensement 2023, population par âge et sexe
  (Insee, Licence Ouverte 2.0), `…_data.csv` ; colonnes lues : `GEO`, `GEO_OBJECT`, `AGE`, `SEX`, `OBS_VALUE` ;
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
- H228 (`retirer`) : chaque (code, réglage) de vie-locale-retraits.csv devient « pas de chiffre », avant l'écriture.

Sortie (plan, « Le fichier de la vie locale ») : {"codes": [34 746 codes, ordre de communes.json], "commerces": [...],
"restaurants": [...], "services": [...], "culture": [...], "soins": [...], "age": [...], "age_france": 420} ; un entier
ou `null` (pas de chiffre) par commune, dans l'ordre de `codes` ; l'âge en dixièmes d'année (453 = 45,3 ans). Lu par
src/domain/vieLocale.ts (`lireVieLocale`). Les comptes contrôlés portent sur les valeurs servies, relues dans le
fichier : un retrait en déplace un d'une unité, et se note alors dans ATTENDU.

Usage : python3 -I scripts/data/vie_locale.py  (s'arrête sur le premier contrôle qui échoue ; 2 à 3 minutes)
        python3 -I scripts/data/vie_locale.py --communes <fichier.json> [--extrait-equipements <fichier.csv>]
            [--extrait-ages <fichier.csv>] [--retraits <fichier.csv>]
        Mode de test : `--communes` = {"populations": {"<code>": habitants}, "arrondissements": {"<code>": "<ville>"}}
        (les communes du calcul, à la place de communes.json) ; les extraits sont des lignes au format des sources
        (séparateur « ; », mêmes noms de colonnes) ; le fichier qui serait servi est écrit sur la sortie standard, par le
        même chemin que le vrai calcul ; une colonne dont l'extrait n'est pas donné reste à `null` ; sans `--retraits`,
        aucun retrait.
"""
import csv
import gzip
import hashlib
import io
import json
import os
import sys
import zipfile
from decimal import Decimal, InvalidOperation, getcontext
from fractions import Fraction

ICI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(ICI, '..', '..')
RAW = os.path.join(ROOT, 'data-raw')
OUT = os.path.join(ROOT, 'public', 'data')
RETRAITS = os.path.join(ICI, 'vie-locale-retraits.csv')

# Fichiers figés par la tâche 0a (2026-11-27) : un fichier changé arrête le script.
BPE = 'bpe-2025/BPE25.zip'
RP = 'rp-2023/DS_RP_TD_POPULATION_AGESEX_PRINC_2023_CSV_FR.zip'
FICHIERS = {
    BPE: 'afb4d8bd07a66b5f63b68ea9eef16da63413d3ec53d9e77fa4b9ac3c9f02e0c4',
    RP: '48e2c39b3fc44b33cd5a72101dd5b2562969c63b4f22e1bda99b150964480fa7',
}
BPE_CSV = 'BPE25.csv'
RP_CSV = 'DS_RP_TD_POPULATION_AGESEX_PRINC_2023_data.csv'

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
SORTES_LUES = {t for table in (COMMERCES, SERVICES) for _, _, types in table for t in types}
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


def calculer(codes, populations, equipements=None, ages=None):
    """Les valeurs de chaque commune ({réglage: {code: entier | None}}) et l'âge moyen de l'ensemble. `equipements` =
    `lire_equipements`, `ages` = `lire_ages` ; une source non donnée laisse ses colonnes à None (culture et soins :
    tâche 0c)."""
    valeurs = {r: dict.fromkeys(codes) for r in REGLAGES}
    age_france = None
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
    return valeurs, age_france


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
    """AC-11, AC-14, H228 : le calcul sur des extraits, par le même chemin que les vrais fichiers."""
    communes = json.load(open(option('--communes'), encoding='utf-8'))
    populations = communes['populations']
    codes = list(populations)
    equipements = ages = None
    if option('--extrait-equipements'):
        with open(option('--extrait-equipements'), encoding='utf-8', newline='') as f:
            equipements = lire_equipements(f, communes.get('arrondissements', {}))
    if option('--extrait-ages'):
        with open(option('--extrait-ages'), encoding='utf-8', newline='') as f:
            ages = lire_ages(f)
    valeurs, age_france = calculer(codes, populations, equipements, ages)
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

    print('Calcul (R65, R67)')
    valeurs, age_france = calculer(codes, pop, equipements, ages)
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
    check(all(v is None for r in ('culture', 'soins') for v in relu[r]), 'culture et soins : null partout (tâche 0c)')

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

    brut, gz = len(contenu), len(gzip.compress(contenu, 9, mtime=0))
    print(f'Poids provisoire (culture et soins à null) : {brut} octets bruts, {gz} octets en gzip -9 ; brotli -q 3 : à la main (limite de H224 en tâche 0c)')
    print(f'écrit : {os.path.relpath(chemin, ROOT)} ({brut} octets)')


if __name__ == '__main__':
    main()
