"""Tâche 0b de vie-locale (script de mesure) : d'où vient l'écart entre le tableau « Communes avec au moins un » de
mesures.md (commerces, par sorte) et les comptes par sorte de scripts/data/vie_locale.py ?

Hypothèse à vérifier : mesures.md comptait les 45 arrondissements de Paris, Lyon et Marseille un par un, alors que la
règle (R65) les réunit en 3 villes. Le script compte donc, pour chaque code de la base des équipements lu par R65, les
communes de métropole qui en ont au moins un, des deux façons, avec la même fonction de lecture que le vrai calcul.

Usage : python3 -I docs/plans/2026-11-27-vie-locale/captures/T0b-sortes-arrondissements.py  (deux passages, 30 s)
"""
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, '..', '..', '..', '..', 'scripts', 'data'))
import vie_locale as v  # noqa: E402

# mesures.md, « Commerces alimentaires (D4) » : communes avec au moins un.
MESURES = {'B207': 12614, 'B202': 7793, 'B201': 2579, 'B204': 6877, 'B209': 3622, 'B208': 2824, 'B210': 4089, 'B206': 1269}


def compter(arrondissements):
    with v.ouvrir(v.BPE, v.BPE_CSV) as f:
        lu = v.lire_equipements(f, arrondissements)
    par_type = {}
    for code, sortes in lu['sortes'].items():
        for t in sortes:
            par_type.setdefault(t, set()).add(code)
    return par_type


a_part = compter({})                    # arrondissements comptés un par un (codes tels que publiés)
reunis = compter(v.ARRONDISSEMENTS)     # R65 : Paris, Lyon, Marseille d'un seul tenant
arr = set(v.ARRONDISSEMENTS)

print('code  mesures.md  arrondissements à part  réunis (R65)  arrondissements qui en ont  villes qui en ont')
tout_egal = True
for t, attendu in MESURES.items():
    n_arr = len(a_part[t] & arr)
    n_villes = len(reunis[t] & set(v.PLM))
    egal = len(a_part[t]) == attendu and len(a_part[t]) - n_arr + n_villes == len(reunis[t])
    tout_egal = tout_egal and egal
    print(f"{t}  {attendu:10d}  {len(a_part[t]):22d}  {len(reunis[t]):12d}  {n_arr:26d}  {n_villes:17d}  {'=' if egal else 'DIFFÉRENT'}")
epicerie_a_part = len(a_part['B201'] | a_part['B202'])
epicerie_reunis = len(reunis['B201'] | reunis['B202'])
print(f'épicerie ou supérette (B201 ou B202) : {epicerie_a_part} arrondissements à part, {epicerie_reunis} réunis (mesures.md : « environ 8 500 »)')
print('RÉSULTAT : ' + ('les comptes par sorte de mesures.md sont ceux des arrondissements comptés un par un ; réunis en 3 villes, ce sont ceux de vie_locale.py'
                       if tout_egal else 'écart non expliqué par les arrondissements'))
