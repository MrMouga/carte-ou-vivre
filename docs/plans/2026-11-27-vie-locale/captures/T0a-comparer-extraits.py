"""Tâche 0a de vie-locale (script de mesure) : l'extrait des temps de culture et de soins a-t-il les mêmes lignes, la
même clé (commune, IRIS, carreau) et la même population que l'extrait des services, ligne pour ligne ?

Usage : python3 -I T0a-comparer-extraits.py <services-carreaux.csv.gz> <vie-locale-carreaux.csv.gz>
Code de sortie 1 si une ligne diffère (nombre, clé ou population).
"""
import csv
import gzip
import itertools
import sys

CLE = ['depcom', 'iris', 'idSrc']


def ouvrir(path):
    return gzip.open(path, 'rt', encoding='utf-8', newline='')


with ouvrir(sys.argv[1]) as fa, ouvrir(sys.argv[2]) as fb:
    ra, rb = csv.reader(fa), csv.reader(fb)
    ta, tb = next(ra), next(rb)
    print('en-tête des services   :', ','.join(ta))
    print('en-tête de la vie locale :', ','.join(tb))
    ia, ib = [ta.index(c) for c in CLE + ['pop']], [tb.index(c) for c in CLE + ['pop']]
    print('colonnes communes :', [c for c in ta if c in tb])
    na = nb = cles_differentes = pops_differentes = 0
    exemples = []
    for la, lb in itertools.zip_longest(ra, rb):
        na += la is not None
        nb += lb is not None
        if la is None or lb is None:
            continue
        a, b = [la[i] for i in ia], [lb[i] for i in ib]
        if a[:3] != b[:3]:
            cles_differentes += 1
        elif a[3] != b[3]:
            pops_differentes += 1
        if a != b and len(exemples) < 5:
            exemples.append((a, b))
print(f'lignes des services : {na} ; lignes de la vie locale : {nb}')
print(f'lignes comparées une à une : {min(na, nb)} ; clé (commune, IRIS, carreau) différente : {cles_differentes} ; '
      f'même clé et population différente : {pops_differentes} ; lignes en plus côté services / côté vie locale : '
      f'{max(na - nb, 0)} / {max(nb - na, 0)}')
for a, b in exemples:
    print('  services  ', a)
    print('  vie locale', b)

egal = na == nb and not cles_differentes and not pops_differentes
if not egal:  # second passage, par ensembles : quelles clés manquent d'un côté ou de l'autre
    def cles(path):
        with ouvrir(path) as f:
            r = csv.reader(f)
            t = next(r)
            i = [t.index(c) for c in CLE]
            return {'|'.join(l[j] for j in i) for l in r}
    ca, cb = cles(sys.argv[1]), cles(sys.argv[2])
    print(f'clés distinctes : services {len(ca)}, vie locale {len(cb)} ; seulement côté services : {len(ca - cb)} ; '
          f'seulement côté vie locale : {len(cb - ca)}')
    print('  exemples seulement côté services   :', sorted(ca - cb)[:10])
    print('  exemples seulement côté vie locale :', sorted(cb - ca)[:10])
    par_commune = {}
    for c in ca - cb:
        par_commune[c.split('|')[0]] = par_commune.get(c.split('|')[0], 0) + 1
    print(f'  communes touchées côté services : {len(par_commune)} ; les 20 premières : {sorted(par_commune.items(), key=lambda x: -x[1])[:20]}')
print('RÉSULTAT : ' + ('même nombre de lignes, même clé et même population, ligne pour ligne' if egal else 'DIFFÉRENCE'))
sys.exit(0 if egal else 1)
