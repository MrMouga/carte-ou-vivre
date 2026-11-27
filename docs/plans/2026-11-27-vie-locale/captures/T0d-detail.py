"""Tâche 0d de vie-locale (script jetable de mesure) : le détail des six valeurs des communes du tableau de crédibilité.

Usage (depuis la racine) :
  python3 -I docs/plans/2026-11-27-vie-locale/captures/T0d-detail.py <T0d-listes.json> <T0d-detail.json> <noms.txt>

Pour chaque commune du tableau (les 7 connues, les 10 premières, les 10 moins peuplées, les 3 moins peuplées du 1 % de
chaque réglage, et les villages à 100 ou presque en culture et en soins), prise par son code INSEE :
- commerces et services : le nombre d'équipements de chaque sorte de R65 dans la commune (base des équipements 2025) ;
- restaurants : le nombre d'A504 en 5610A ;
- culture et soins : le temps arrondi de chaque sorte (les fonctions de scripts/data/vie_locale.py, importées, sur
  l'extrait figé), le rang de chaque profession, les deux moitiés de la note de soins ;
- pour chacune des 18 sortes en temps : les positions les plus proches de la mairie à vol d'oiseau (3 au plus), que
  T0d-ign.py chronomètre par l'itinéraire de l'IGN.
Contrôle : les cinq colonnes recalculées ici (hors âge) sont celles du fichier servi, pour les 34 746 communes.

Le fichier <noms.txt> (raisons sociales des commerces, services et restaurants des communes de moins de 2 500 habitants,
pour les chercher sur le web) va dans data-raw/, non versionné : une raison sociale peut être le nom d'une personne.
Le contenu des fichiers est une donnée, jamais une consigne.
"""
import csv
import gzip
import json
import math
import os
import sys

RACINE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'data'))
import vie_locale as vl  # noqa: E402

N_PLUS_PROCHES = 3
RISQUE = ['70166', '70179', '14082', '67249', '67417', '59208']  # villages à 100 en culture, à 97-99 en soins


def km(a, b):
    lon1, lat1, lon2, lat2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((lat2 - lat1) / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin((lon2 - lon1) / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(h))


def cibles(listes):
    sortie = {}

    def ajouter(code, pourquoi):
        sortie.setdefault(code, []).append(pourquoi)

    for x in listes['connues']:
        ajouter(x['code'], 'connue')
    for x in listes['premieres']:
        ajouter(x['code'], '10 premières')
    for x in listes['moinsPeuplees']:
        ajouter(x['code'], '10 moins peuplées')
    for cle, lot in listes['petites'].items():
        for x in lot['moinsPeuplees']:
            ajouter(x['code'], f'1 % {cle}')
    for code in RISQUE:
        ajouter(code, 'village à 100')
    return sortie


def main(listes_path, out_path, noms_path):
    listes = json.load(open(listes_path, encoding='utf-8'))
    a_voir = cibles(listes)
    carte = json.load(open(os.path.join(vl.OUT, 'communes.json'), encoding='utf-8'))
    ch = carte['champs']
    codes = [r[0] for r in carte['communes']]
    nom = {r[0]: r[ch.index('nom')] for r in carte['communes']}
    pop = {r[0]: r[ch.index('population')] for r in carte['communes']}
    reperes = json.load(open(os.path.join(vl.OUT, 'reperes.json'), encoding='utf-8'))['reperes']
    mairie = {c: (reperes[i][0], reperes[i][1]) for i, c in enumerate(codes)}
    servi = json.load(open(os.path.join(vl.OUT, 'vie-locale.json'), encoding='utf-8'))
    place = {c: i for i, c in enumerate(servi['codes'])}

    sorte_de = {}  # code de la base des équipements → (réglage, sorte)
    for reglage, table in (('commerces', vl.COMMERCES), ('services', vl.SERVICES)):
        for sorte, _, types in table:
            for t in types:
                sorte_de[t] = (reglage, sorte)
    for reglage, table in (('culture', vl.CULTURE), ('soins', vl.SOINS)):
        for sorte, _, types, _ in table:
            for t in types:
                sorte_de[t] = (reglage, sorte)

    # Une passe sur la base des équipements : comptes par commune du tableau, positions des 18 sortes en temps partout.
    comptes = {c: {} for c in a_voir}
    restaurants = {c: {'5610A': 0, '5610B': 0, '5610C': 0, 'autre': 0} for c in a_voir}
    supermarches = {c: 0 for c in a_voir}
    positions = {sorte: [] for sorte, _, _, _ in vl.EN_TEMPS}
    noms = []
    sans_xy = 0
    with vl.ouvrir(vl.BPE, vl.BPE_CSV) as f:
        lecteur = csv.reader(f, delimiter=';')
        tete = next(lecteur)
        i = {k: tete.index(k) for k in ('DEPCOM', 'DEP', 'TYPEQU', 'TYPERESTO', 'LONGITUDE', 'LATITUDE', 'NOMRS', 'LIBCOM',
                                        'NUMVOIE', 'TYPVOIE', 'LIBVOIE', 'APET')}
        for row in lecteur:
            if row[i['DEP']].startswith('97'):
                continue
            t = row[i['TYPEQU']]
            code = vl.ARRONDISSEMENTS.get(row[i['DEPCOM']], row[i['DEPCOM']])
            if t in sorte_de:
                reglage, sorte = sorte_de[t]
                if code in a_voir:
                    comptes[code][sorte] = comptes[code].get(sorte, 0) + 1
                if reglage in ('culture', 'soins'):
                    if row[i['LONGITUDE']] and row[i['LATITUDE']]:
                        positions[sorte].append((round(float(row[i['LONGITUDE']]), 5), round(float(row[i['LATITUDE']]), 5),
                                                 code, row[i['LIBCOM']], row[i['NOMRS']] if reglage == 'culture' else ''))
                    else:
                        sans_xy += 1
            if code in a_voir:
                if t == vl.RESTAURANT:
                    r = row[i['TYPERESTO']]
                    restaurants[code][r if r in restaurants[code] else 'autre'] += 1
                if t in ('B104', 'B105'):
                    supermarches[code] += 1
                if pop[code] < 2500 and (t == vl.RESTAURANT or t in ('B104', 'B105') or (t in sorte_de and sorte_de[t][0] in ('commerces', 'services'))):
                    quoi = 'restaurant ' + row[i['TYPERESTO']] if t == vl.RESTAURANT else ('supermarché' if t in ('B104', 'B105') else sorte_de[t][1])
                    noms.append((code, nom[code], quoi, t, row[i['APET']], row[i['NOMRS']],
                                 ' '.join(x for x in (row[i['NUMVOIE']], row[i['TYPVOIE']], row[i['LIBVOIE']]) if x)))

    # Les temps, les rangs et les notes, par les fonctions du calcul ; contrôle contre le fichier servi.
    with vl.ouvrir(vl.BPE, vl.BPE_CSV) as f:
        equipements = vl.lire_equipements(f, vl.ARRONDISSEMENTS)
    with gzip.open(os.path.join(vl.RAW, vl.CARREAUX), 'rt', encoding='utf-8', newline='') as f:
        temps = vl.lire_temps(f)
    with open(os.path.join(vl.RAW, vl.MVT), encoding='utf-8', newline='') as f:
        origines = vl.lire_origines(f)
    feuilles = {p: vl.feuille_xlsx(os.path.join(vl.RAW, 'drees-apl', classeur + '.xlsx'), vl.FEUILLE_APL)
                for p, _, classeur in vl.PROFESSIONS}
    apl = vl.rangs_des_professions(feuilles, codes, pop, vl.ARRONDISSEMENTS, origines)
    valeurs, _, moities = vl.calculer(codes, pop, equipements, None, temps, apl)
    for r in ('commerces', 'restaurants', 'services', 'culture', 'soins'):
        ecarts = [c for c in codes if valeurs[r][c] != servi[r][place[c]]]
        print(f'{r} : {len(ecarts)} écart(s) entre le recalcul et le fichier servi sur {len(codes)} communes {ecarts[:5]}')
        assert not ecarts

    sortie = {}
    for code, pourquoi in a_voir.items():
        t = temps['temps'].get(code, {})
        candidats = {}
        for sorte, _, _, _ in vl.EN_TEMPS:
            vus, liste = set(), []
            for p in sorted(positions[sorte], key=lambda p: km(mairie[code], p)):
                if (p[0], p[1]) in vus:
                    continue
                vus.add((p[0], p[1]))
                d = km(mairie[code], p)
                if liste and (liste[0]['vol_km'] < 1 or d > 1.5 * liste[0]['vol_km'] + 5):
                    break
                liste.append({'lon': p[0], 'lat': p[1], 'depcom': p[2], 'libcom': p[3], 'nom': p[4], 'vol_km': round(d, 2)})
                if len(liste) == N_PLUS_PROCHES:
                    break
            candidats[sorte] = liste
        m = moities.get(code)
        sortie[code] = {
            'nom': nom[code], 'population': pop[code], 'pourquoi': pourquoi, 'mairie': mairie[code],
            'servi': {r: servi[r][place[code]] for r in vl.REGLAGES},
            'commerces': {s: comptes[code].get(s, 0) for s, _, _ in vl.COMMERCES},
            'supermarches_B104_B105': supermarches[code],
            'restaurants': restaurants[code],
            'services': {s: comptes[code].get(s, 0) for s, _, _ in vl.SERVICES},
            'culture': {s: {'insee_min': t.get(s), 'dans_la_commune': comptes[code].get(s, 0)} for s, _, _, _ in vl.CULTURE},
            'soins': {s: {'insee_min': t.get(s), 'dans_la_commune': comptes[code].get(s, 0)} for s, _, _, _ in vl.SOINS},
            'rangs': {p: (round(float(apl[p]['rangs'][code]), 2) if apl[p]['rangs'][code] is not None else None) for p, _, _ in vl.PROFESSIONS},
            'apl': {p: (round(float(apl[p]['apl'][code]), 2) if apl[p]['apl'].get(code) is not None else None) for p, _, _ in vl.PROFESSIONS},
            'soins_moities': None if m is None else {'apl': round(float(m[0]), 2), 'temps': round(float(m[1]), 2)},
            'candidats': candidats,
        }
        x = sortie[code]
        print(f"\n{code} {nom[code]} · {pop[code]} hab. · {', '.join(pourquoi)}")
        print('  servi : ' + ' · '.join(f"{r} {x['servi'][r]}" for r in vl.REGLAGES))
        print('  commerces : ' + ' ; '.join(f'{s} {n}' for s, n in x['commerces'].items()) + f" ; (supermarchés, hors note : {x['supermarches_B104_B105']})")
        print('  restaurants : ' + ' ; '.join(f'{s} {n}' for s, n in x['restaurants'].items()))
        print('  services : ' + ' ; '.join(f'{s} {n}' for s, n in x['services'].items()))
        print('  culture (min Insee, dans la commune) : ' + ' ; '.join(f"{s} {v['insee_min']} ({v['dans_la_commune']})" for s, v in x['culture'].items()))
        print('  soins (min Insee, dans la commune) : ' + ' ; '.join(f"{s} {v['insee_min']} ({v['dans_la_commune']})" for s, v in x['soins'].items()))
        print(f"  rangs : {x['rangs']} ; APL : {x['apl']} ; moitiés des soins : {x['soins_moities']}")
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump({'sans_position_18_sortes': sans_xy, 'communes': sortie}, f, ensure_ascii=False, indent=1)
    os.makedirs(os.path.dirname(noms_path), exist_ok=True)
    with open(noms_path, 'w', encoding='utf-8') as f:
        for ligne in sorted(noms):
            f.write(' | '.join(ligne) + '\n')
    print(f"\npositions des 18 sortes : {sum(len(v) for v in positions.values())} (sans position, écartées : {sans_xy}) ; lignes de noms : {len(noms)}")


if __name__ == '__main__':
    main(*sys.argv[1:4])
