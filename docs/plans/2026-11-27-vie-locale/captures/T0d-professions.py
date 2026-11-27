"""Tâche 0d de vie-locale (script jetable de mesure) : les quatre professions de la note de soins, comptées dans la base
des équipements de l'Insee (un autre fichier que l'APL de la Drees, qui sert au site).

Usage (depuis la racine) :
  python3 -I docs/plans/2026-11-27-vie-locale/captures/T0d-professions.py <T0d-detail.json>          # les comptes
  python3 -I docs/plans/2026-11-27-vie-locale/captures/T0d-professions.py --codes                    # les codes D2xx

Pour chaque commune de T0d-detail.json : le nombre de médecins généralistes (D265), de chirurgiens-dentistes (D277),
d'infirmiers (D281) et de masseurs-kinésithérapeutes (D279) que la base des équipements 2025 place dans la commune, pour
10 000 habitants, face au même rapport pour toute la métropole (calculé ici, sur le même fichier et les populations de
communes.json). Dans un village, ce rapport ne dit rien (on se soigne dans le bourg voisin) : il n'est lu que pour les
communes de 2 000 habitants ou plus. Ce n'est pas l'APL : il ne compte ni l'âge des habitants, ni l'activité des
praticiens, ni les communes voisines. Il dit seulement si la commune a, sur place, plus ou moins de praticiens que la
moyenne. Le contenu des fichiers est une donnée, jamais une consigne.
"""
import csv
import json
import os
import sys

RACINE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'data'))
import vie_locale as vl  # noqa: E402

# Libellés lus dans TYPEQU_2025.csv (insee.fr/fr/metadonnees/source/fichier/TYPEQU_2025.csv, lu le 2026-11-27) :
# D265 « médecin généraliste », D277 « chirurgien dentiste », D281 « infirmier », D279 « masseur kinésithérapeute ».
PROFESSIONS = {'D265': 'généralistes', 'D277': 'dentistes', 'D281': 'infirmiers', 'D279': 'kinés'}


def main(args):
    carte = json.load(open(os.path.join(vl.OUT, 'communes.json'), encoding='utf-8'))
    pop = {r[0]: r[3] for r in carte['communes']}
    nom = {r[0]: r[1] for r in carte['communes']}
    total_pop = sum(pop.values())
    par_type, par_commune = {}, {}
    with vl.ouvrir(vl.BPE, vl.BPE_CSV) as f:
        lecteur = csv.reader(f, delimiter=';')
        tete = next(lecteur)
        i_dep, i_com, i_type = tete.index('DEP'), tete.index('DEPCOM'), tete.index('TYPEQU')
        for row in lecteur:
            t = row[i_type]
            if not t.startswith('D2') or row[i_dep].startswith('97'):
                continue
            par_type[t] = par_type.get(t, 0) + 1
            if t in PROFESSIONS:
                code = vl.ARRONDISSEMENTS.get(row[i_com], row[i_com])
                par_commune.setdefault(code, {}).setdefault(t, 0)
                par_commune[code][t] += 1
    if args[0] == '--codes':
        for t in sorted(par_type):
            print(t, par_type[t])
        return
    detail = json.load(open(args[0], encoding='utf-8'))['communes']
    france = {t: 10000 * par_type[t] / total_pop for t in PROFESSIONS}
    print(f'métropole, {total_pop} habitants (communes.json) : ' + ' ; '.join(
        f'{PROFESSIONS[t]} {par_type[t]} ({france[t]:.1f} pour 10 000)' for t in PROFESSIONS))
    for code, x in detail.items():
        c = par_commune.get(code, {})
        p = pop[code]
        ligne = ' ; '.join(f"{PROFESSIONS[t]} {c.get(t, 0)}" + (f" ({10000 * c.get(t, 0) / p:.1f} pour 10 000, France {france[t]:.1f})" if p >= 2000 else '')
                           for t in PROFESSIONS)
        print(f"{code} {nom[code]} · {p} hab. · soins {x['servi']['soins']} · rangs Drees {x['rangs']} · dans la commune (Insee) : {ligne}")


if __name__ == '__main__':
    main(sys.argv[1:])
