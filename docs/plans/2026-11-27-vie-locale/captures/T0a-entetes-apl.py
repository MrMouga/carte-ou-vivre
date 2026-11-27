"""Mesure de la tâche 0a de vie-locale (sortie 2 du plan) : l'en-tête de la feuille « APL 2024 » des quatre classeurs de
la Drees, tel que lu. Script de mesure, sans règle : la lecture qui sert au calcul est écrite en tâche 0c.

Usage (depuis la racine du dépôt) : python3 -I docs/plans/2026-11-27-vie-locale/captures/T0a-entetes-apl.py
Arrêt (code 1) si un titre attendu est absent ou en double, ou si l'en-tête, les unités ou les données ne sont pas aux
lignes 9, 10 et 11 du tableur.
"""
import os
import re
import sys
import xml.etree.ElementTree as ET
import zipfile

RAW = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', 'data-raw', 'drees-apl')
FEUILLE = 'APL 2024'
M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
POP_STD = 'Population standardisée 2022 pour '  # titre attendu « Population standardisée 2022 pour … » (suite non écrite au plan)
# Titres attendus (plan, lus le 2026-11-27) : tels quels, espace finale comprise. Le dernier élément de chaque liste
# avant « Population totale 2022 » est un début de titre (POP_STD).
# Écart au plan, mesuré au premier passage (2026-11-27 21:14) : les titres « … de 62 ans ou moins » et « … de 60 ans ou
# moins » portent eux aussi une espace finale, que le plan ne signale que pour « … de 65 ans ou moins » ; écrits ici
# tels que lus (sans l'espace, les deux contrôles échouaient : 0 titre exact).
ATTENDUS = {
    'apl-medecins-generalistes.xlsx': [
        'Code commune INSEE', 'Commune', 'APL aux médecins généralistes',
        'APL aux médecins généralistes de 65 ans ou moins ', 'APL aux médecins généralistes de 62 ans ou moins ',
        'APL aux médecins généralistes de 60 ans ou moins ', POP_STD + 'la médecine générale', 'Population totale 2022'],
    'apl-chirurgiens-dentistes.xlsx': ['Code commune INSEE', 'Commune', 'APL aux chirurgiens-dentistes', POP_STD, 'Population totale 2022'],
    'apl-infirmiers.xlsx': ['Code commune INSEE', 'Commune', 'APL aux infirmières', POP_STD, 'Population totale 2022'],
    'apl-kinesitherapeutes.xlsx': ['Code commune INSEE', 'Commune', 'APL aux kinésithérapeutes', POP_STD, 'Population totale 2022'],
}


def lignes(path, nom):
    """Lignes de la feuille `nom` : (numéro de ligne du tableur, {lettre de colonne: valeur texte})."""
    z = zipfile.ZipFile(path)
    wb = ET.fromstring(z.read('xl/workbook.xml'))
    feuilles = [s.get('name') for s in wb.find('{%s}sheets' % M)]
    rid = next(s.get('{%s}id' % REL) for s in wb.find('{%s}sheets' % M) if s.get('name') == nom)
    cible = next(r.get('Target') for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels')) if r.get('Id') == rid)
    partages = [''.join(t.text or '' for t in si.iter('{%s}t' % M)) for si in ET.fromstring(z.read('xl/sharedStrings.xml'))]
    out = []
    for _, el in ET.iterparse(z.open('xl/' + cible.lstrip('/').replace('xl/', ''))):
        if el.tag == '{%s}row' % M:
            ligne = {}
            for cell in el:
                v = cell.find('{%s}v' % M)
                if v is None:
                    is_ = cell.find('{%s}is' % M)
                    val = ''.join(t.text or '' for t in is_.iter('{%s}t' % M)) if is_ is not None else ''
                else:
                    val = partages[int(v.text)] if cell.get('t') == 's' else v.text
                if val != '':
                    ligne[re.match(r'[A-Z]+', cell.get('r')).group()] = val
            out.append((int(el.get('r')), ligne))
            el.clear()
    return feuilles, out


def main():
    echecs = 0

    def check(cond, msg):
        nonlocal echecs
        print(('  ok   ' if cond else '  ÉCHEC ') + msg)
        echecs += not cond

    for fichier, attendus in ATTENDUS.items():
        feuilles, lues = lignes(os.path.join(RAW, fichier), FEUILLE)
        par_numero = dict(lues)
        print(f'=== {fichier}')
        print(f'  feuilles : {feuilles}')
        for n in range(1, 9):
            if par_numero.get(n):
                print(f'  ligne {n} : {par_numero[n]}')
        entete, unites, premiere = par_numero.get(9, {}), par_numero.get(10, {}), par_numero.get(11, {})
        print(f'  ligne 9 (en-tête), {len(entete)} colonnes :')
        for col, titre in entete.items():
            print(f'    {col} : {titre!r}')
        print(f'  ligne 10 (unités) : {unites}')
        print(f'  ligne 11 (première ligne de données) : {premiere}')
        titres = list(entete.values())
        check(len(titres) == len(attendus), f'{len(titres)} colonnes à la ligne 9 (attendu {len(attendus)})')
        check(len(set(titres)) == len(titres), 'aucun titre en double à la ligne 9')
        for a in attendus:
            if a == POP_STD:
                n = sum(t.startswith(a) for t in titres)
                check(n == 1, f'un seul titre qui commence par {a!r} ({n}) : {[t for t in titres if t.startswith(a)]}')
            else:
                check(titres.count(a) == 1, f'titre {a!r} présent une fois ({titres.count(a)})')
        check(re.fullmatch(r'[0-9][0-9AB][0-9]{3}', premiere.get('A', '')) is not None,
              f"ligne 11, colonne A : un code de commune ({premiere.get('A')!r})")
        check(re.fullmatch(r'[0-9][0-9AB][0-9]{3}', unites.get('A', '')) is None,
              f"ligne 10, colonne A : pas un code de commune ({unites.get('A')!r})")
        donnees = [(n, l) for n, l in lues if n >= 11 and l.get('A')]
        codes = [l['A'] for _, l in donnees]
        apres = [(n, l) for n, l in lues if n >= 11 and l and not l.get('A')]
        print(f'  lignes de données (ligne 11 et suivantes, colonne A remplie) : {len(donnees)}, de la ligne {donnees[0][0]} à la ligne {donnees[-1][0]}')
        print(f'  dernière ligne de données : {donnees[-1][1]}')
        print(f'  lignes non vides sans code après la ligne 11 : {len(apres)}')
        check(len(donnees) == 34890, f'{len(donnees)} lignes de données (attendu 34 890)')
        check(len(set(codes)) == len(codes), 'un code de commune par ligne, sans double')
        check(all(re.fullmatch(r'[0-9][0-9AB][0-9]{3}', c) for c in codes), 'tous les codes ont la forme d\'un code INSEE')
    print('TOUS LES CONTRÔLES OK' if not echecs else f'{echecs} CONTRÔLE(S) EN ÉCHEC')
    sys.exit(1 if echecs else 0)


if __name__ == '__main__':
    main()
