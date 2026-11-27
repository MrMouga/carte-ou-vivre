"""Tâche 0d de vie-locale (script jetable de mesure) : l'écart entre les temps du site (Insee, moitié des habitants) et ceux
de l'itinéraire de l'IGN (depuis la mairie), sur tous les couples (commune, sorte) de T0d-ign.json.

Usage (depuis la racine) : python3 -I docs/plans/2026-11-27-vie-locale/captures/T0d-ecart-ign.py <T0d-ign.json>
"""
import json
import statistics
import sys


def main(chemin):
    communes = json.load(open(chemin, encoding='utf-8'))['communes']
    couples = [(x['temps_site'][s], x['temps_ign'][s]) for x in communes.values() for s in x['temps_site']
               if x['temps_site'][s] is not None and x['temps_ign'][s] is not None]
    for titre, lot in (('tous les temps', couples), ('temps du site de 10 min ou plus', [c for c in couples if c[0] >= 10])):
        ecarts = [b - a for a, b in lot]
        rapports = [b / a for a, b in lot]
        print(f"{titre} : {len(lot)} couples ; IGN plus long {sum(1 for e in ecarts if e > 0)}, égal {sum(1 for e in ecarts if e == 0)}, "
              f"plus court {sum(1 for e in ecarts if e < 0)} ; écart médian {statistics.median(ecarts):+.0f} min ; rapport IGN / site médian "
              f"{statistics.median(rapports):.2f} ; quartiles {statistics.quantiles(rapports, n=4)[0]:.2f} et {statistics.quantiles(rapports, n=4)[2]:.2f}")
    for r in ('culture', 'soins'):
        notes = [(x[f'{r}_site'], x[f'{r}_ign']) for x in communes.values() if x[f'{r}_site'] is not None and x[f'{r}_ign'] is not None]
        ecarts = [b - a for a, b in notes]
        print(f"note de {r} : {len(notes)} communes ; refaite avec l'IGN : plus basse {sum(1 for e in ecarts if e < 0)}, égale {sum(1 for e in ecarts if e == 0)}, "
              f"plus haute {sum(1 for e in ecarts if e > 0)} ; écart médian {statistics.median(ecarts):+.0f} point(s), le plus grand {min(ecarts):+d}")


if __name__ == '__main__':
    main(sys.argv[1])
