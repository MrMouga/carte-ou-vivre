"""Tâche 0c de vie-locale, sonde (mesure, sans écriture) : ce que contiennent les quatre classeurs de la Drees, feuille
« APL 2024 », pour les communes de la carte. Sert à décider la lecture de vie_locale.py ; ne calcule aucune note.

Usage : python3 -I docs/plans/2026-11-27-vie-locale/captures/T0c-sonde-apl.py
"""
import json
import os
import sys
from decimal import Decimal, InvalidOperation

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..')
sys.path.insert(0, os.path.join(ROOT, 'scripts', 'data'))
from communes import feuille_xlsx  # noqa: E402

RAW = os.path.join(ROOT, 'data-raw', 'drees-apl')
CLASSEURS = ['apl-medecins-generalistes.xlsx', 'apl-chirurgiens-dentistes.xlsx', 'apl-infirmiers.xlsx',
             'apl-kinesitherapeutes.xlsx']
PLM = {'75056': (75101, 75120), '69123': (69381, 69389), '13055': (13201, 13216)}
ARR = {str(a): v for v, (p, d) in PLM.items() for a in range(p, d + 1)}

carte = json.load(open(os.path.join(ROOT, 'public', 'data', 'communes.json'), encoding='utf-8'))
ch = carte['champs']
codes = [r[0] for r in carte['communes']]
pop = {r[0]: r[ch.index('population')] for r in carte['communes']}
nom = {r[0]: r[ch.index('nom')] for r in carte['communes']}

for classeur in CLASSEURS:
    lignes = feuille_xlsx(os.path.join(RAW, classeur), 'APL 2024')
    i_tete = next(i for i, r in enumerate(lignes) if 'Code commune INSEE' in [v.strip() for v in r.values()])
    tete = {lettre: titre.strip() for lettre, titre in lignes[i_tete].items()}
    print(f'{classeur} : en-tête à la ligne lue n° {i_tete + 1} ; titres {tete}')
    col_code = next(lettre for lettre, t in tete.items() if t == 'Code commune INSEE')
    donnees = [r for r in lignes[i_tete + 1:] if (r.get(col_code) or '').strip()]
    print(f'  {len(donnees)} lignes avec un code ; {len(lignes) - i_tete - 1 - len(donnees)} sans code après l\'en-tête')
    par_code = {r[col_code].strip(): r for r in donnees}
    print(f'  codes distincts : {len(par_code)} ; outre-mer (97) : {sum(1 for c in par_code if c.startswith("97"))}')
    carte_presentes = [c for c in codes if c in par_code]
    arr_presents = [a for a in ARR if a in par_code]
    hors = [c for c in par_code if not c.startswith('97') and c not in pop and c not in ARR]
    print(f'  communes de la carte présentes : {len(carte_presentes)} ; arrondissements présents : {len(arr_presents)} sur {len(ARR)} ;'
          f' lignes de Paris, Lyon, Marseille entières : {[c for c in PLM if c in par_code]}')
    print(f'  codes de métropole hors carte et hors arrondissements : {len(hors)} {hors[:12]}')
    absentes = [c for c in codes if c not in par_code and c not in PLM]
    print(f'  communes de la carte absentes (hors Paris, Lyon, Marseille) : {len(absentes)} '
          f'{[(c, nom[c], pop[c]) for c in absentes]}')
    for lettre, titre in tete.items():
        if titre in ('Code commune INSEE', 'Commune'):
            continue
        vides, non_nombres, negatifs, valeurs = 0, [], 0, []
        for c in carte_presentes + arr_presents:
            v = (par_code[c].get(lettre) or '').strip()
            if v == '':
                vides += 1
                continue
            try:
                d = Decimal(v)
            except InvalidOperation:
                non_nombres.append((c, v))
                continue
            negatifs += d < 0
            valeurs.append(d)
        print(f'  « {titre} » ({lettre}) : {len(valeurs)} nombres, {vides} vides, {len(non_nombres)} non numériques {non_nombres[:5]},'
              f' {negatifs} négatifs ; min {min(valeurs)}, max {max(valeurs)} ; exemples écrits : '
              f'{[(par_code[c].get(lettre)) for c in ("32013", "75101", "05157")]}')
    zero_pop = [(c, par_code[c]) for c in codes if c in par_code and pop[c] == 0]
    print(f'  communes de la carte de population 0 présentes dans le classeur : {zero_pop}')
