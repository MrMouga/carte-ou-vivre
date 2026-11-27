"""Tâche 0d de vie-locale (script jetable) : met en tableaux (Markdown) les mesures de T0d-listes, T0d-detail, T0d-ign,
T0d-osm et T0d-entreprises, pour credibilite-vie-locale.md. Ne mesure rien : il assemble.

Usage (depuis la racine) :
  python3 -I docs/plans/2026-11-27-vie-locale/captures/T0d-tableaux.py <dossier captures>
"""
import json
import os
import sys

NOMS = {'cinema': 'cinéma', 'bibliotheque': 'bibliothèque', 'spectacle': 'spectacle', 'exposition': 'exposition',
        'conservatoire': 'conservatoire', 'patrimoine': 'patrimoine'}


def court(cote):
    return 'même côté' if cote == 'même côté' else cote.replace('AUTRE CÔTÉ (pastille ', '**autre côté de ').replace(')', '**')


def main(dossier):
    def lire(nom):
        chemin = os.path.join(dossier, nom)
        return json.load(open(chemin, encoding='utf-8')) if os.path.exists(chemin) else {}

    listes, detail, ign, osm, ent = (lire('T0d-listes.json'), lire('T0d-detail.json')['communes'], lire('T0d-ign.json')['communes'],
                                     lire('T0d-osm.json'), lire('T0d-entreprises.json'))
    # L'annuaire répond 0 à tout pour les codes de Corse (2A, 2B), même pour les 15 restaurants de Cargèse
    # (T0d-entreprises-controle.txt) : ses réponses pour la Corse ne sont pas une mesure, elles sont écartées.
    ent = {code: v for code, v in ent.items() if not code.startswith('2')}

    def manques(code, r):
        o = osm.get(code)
        if not o:
            return 'OSM : pas de réponse'
        seuls = [s for s, n in o['comptes_site'][r].items() if n > 0 and o['comptes_osm'][r][s] == 0]
        plus = [s for s, n in o['comptes_site'][r].items() if n == 0 and o['comptes_osm'][r][s] > 0]
        t = []
        if seuls:
            t.append('absents d\'OSM : ' + ', '.join(s + (f" (annuaire : {ent[code][s]})" if s in ent.get(code, {}) else '') for s in seuls))
        if plus:
            t.append('**dans OSM, pas sur le site : ' + ', '.join(plus) + '**')
        return ' ; '.join(t)

    def drapeaux(code, quoi=('commerces', 'services', 'restaurants', 'soins', 'culture')):
        d = []
        o, g = osm.get(code), ign.get(code)
        for r in quoi:
            if r in ('soins', 'culture'):
                if g and g[f'cote_{r}'].startswith('AUTRE'):
                    d.append(f"{r} {court(g[f'cote_{r}'])} (IGN)")
            elif o and o[f'cote_{r}'].startswith('AUTRE'):
                sens = 'OSM en a plus' if o[f'{r}_osm'] > o[f'{r}_site'] else 'OSM en a moins'
                d.append(f"{r} {court(o[f'cote_{r}'])} ({sens})")
        return ' ; '.join(d) or 'aucun'

    print('## 1. Les 7 communes connues\n')
    for x in listes['connues']:
        code = x['code']
        d, g, o = detail[code], ign[code], osm.get(code)
        print(f"### {d['nom']} ({code}) — {d['population']} habitants\n")
        print('| Réglage | Site | Autre source | Côté |')
        print('|---|---|---|---|')
        if o:
            print(f"| Commerces | {o['commerces_site']} | OSM {o['commerces_osm']} ({o['supermarches_osm']} supermarchés en plus) ; {manques(code, 'commerces')} | {court(o['cote_commerces'])} |")
            print(f"| Restaurants | {o['restaurants_site']} | OSM {o['restaurants_osm']} (+ {o['restauration_rapide_osm']} en restauration rapide)" + (f" ; annuaire : {ent[code]['restaurants']} actifs" if 'restaurants' in ent.get(code, {}) else '') + f" | {court(o['cote_restaurants'])} |")
            print(f"| Services | {o['services_site']} | OSM {o['services_osm']} ; {manques(code, 'services')} | {court(o['cote_services'])} |")
        else:
            print('| Commerces, restaurants, services | | OSM : pas de réponse | |')
        cult = ' ; '.join(f"{NOMS[s]} {g['temps_site'][s]}/{g['temps_ign'][s]} min" + (f" ({g['vers'][s]['nom'].title()[:45]}, {g['vers'][s]['libcom'].title()})" if s in g['vers'] else '') for s in NOMS)
        print(f"| Culture | {g['culture_site']} | IGN {g['culture_ign']} · site/IGN : {cult} | {court(g['cote_culture'])} |")
        m = d['soins_moities']
        soins = ' ; '.join(f"{s} {g['temps_site'][s]}/{g['temps_ign'][s]}" + (f" ({g['vers'][s]['libcom'].title()})" if s in g['vers'] and g['vers'][s]['depcom'] != code else '') for s in d['soins'])
        print(f"| Soins | {g['soins_site']} (APL {m['apl']} + temps {m['temps']}) | IGN {g['soins_ign']} (temps {g['soins_temps_ign']:.1f}) · rangs Drees : " + ', '.join(f"{p} {r:.0f}" for p, r in d['rangs'].items()) + f" · site/IGN, min : {soins} | {court(g['cote_soins'])} |")
        print()

    for titre, cle in (('## 2a. Les 10 premières au prix de départ', 'premieres'), ('## 2b. Loyer « Sans limite » : les 10 moins peuplées', 'moinsPeuplees')):
        print(titre + '\n')
        print('| # | Commune | Hab. | Loyer 52 m² | Commerces site / OSM | Services site / OSM | Restaurants site / OSM | Soins site / IGN | Culture site / IGN | Drapeaux |')
        print('|---:|---|---:|---:|---|---|---|---|---|---|')
        for i, x in enumerate(listes[cle], 1):
            code = x['code']
            o, g = osm.get(code), ign[code]
            oc = (f"{o['commerces_site']} / {o['commerces_osm']}" + (f" ({o['commerces_osm_avec_supermarche']} avec supermarchés)" if o['commerces_osm_avec_supermarche'] != o['commerces_osm'] else '')) if o else f"{x['commerces']} / ?"
            os_ = f"{o['services_site']} / {o['services_osm']}" if o else f"{x['services']} / ?"
            orr = (f"{o['restaurants_site']} / {o['restaurants_osm']}" + (f" (annuaire {ent[code]['restaurants']})" if 'restaurants' in ent.get(code, {}) else '')) if o else f"{x['restaurants']} / ?"
            print(f"| {i} | {x['nom']} ({x['dep']}, {code}) | {x['population']} | {x.get('loyer', '')} | {oc} | {os_} | {orr} | {g['soins_site']} / {g['soins_ign']} | {g['culture_site']} / {g['culture_ign']} | {drapeaux(code)} |")
        print()
        for x in listes[cle]:
            code = x['code']
            if code in osm:
                t = [m for m in (manques(code, 'commerces'), manques(code, 'services')) if m]
                if t:
                    print(f"- {x['nom']} : " + ' · '.join(t))
            if ign[code]['paliers_differents']:
                print(f"- {x['nom']}, paliers de temps différents : " + ' ; '.join(ign[code]['paliers_differents']))
        print()

    print('## 3. Moins de 500 habitants, 1 % par réglage : les 3 moins peuplées\n')
    for cle, lot in listes['petites'].items():
        print(f"### {cle} — {lot['avec']} communes, 1 % = {lot['k']}, de {lot['premiere']} à {lot['borne']} ({lot['auDela']} à ce niveau ou au-delà)\n")
        for x in lot['moinsPeuplees']:
            code = x['code']
            d, g, o = detail[code], ign[code], osm.get(code)
            base = f"- {x['nom']} ({x['dep']}, {code}), {x['population']} hab. : {cle} {x[cle]}"
            if cle in ('commerces', 'services'):
                compte = {s: n for s, n in d[cle].items() if n}
                print(base + f" · site : {compte} · " + (f"OSM {o[cle + '_osm']} {o['comptes_osm'][cle]} · {manques(code, cle)} · {court(o['cote_' + cle])} · OSM : {' ; '.join(o['noms_osm'])[:400]}" if o else 'OSM : pas de réponse'))
            elif cle == 'restaurants':
                print(base + f" · site : {d['restaurants']} · " + (f"OSM {o['restaurants_osm']} restaurants (+ {o['restauration_rapide_osm']} rapides) · {court(o['cote_restaurants'])} · OSM : {' ; '.join(n for n in o['noms_osm'] if n.startswith('restaurant'))[:500]}" if o else 'OSM : pas de réponse'))
            elif cle == 'culture':
                cult = ' ; '.join(f"{NOMS[s]} {g['temps_site'][s]}/{g['temps_ign'][s]} min" + (f" ({g['vers'][s]['nom'].title()[:40]}, {g['vers'][s]['libcom'].title()})" if s in g['vers'] else '') for s in NOMS)
                print(base + f" · IGN {g['culture_ign']} · {court(g['cote_culture'])} · site/IGN : {cult}")
            elif cle == 'soins':
                m = d['soins_moities']
                print(base + f" (APL {m['apl']} + temps {m['temps']}) · IGN {g['soins_ign']} (temps {g['soins_temps_ign']:.1f}) · {court(g['cote_soins'])} · rangs Drees {d['rangs']} · pharmacie {g['temps_site']['pharmacie']}/{g['temps_ign']['pharmacie']} min"
                      + (f" ({g['vers']['pharmacie']['libcom'].title()})" if 'pharmacie' in g['vers'] else ''))
            else:
                print(base + ' · voir T0d-insee-age.txt')
        print()

    print('## 4. Villages à 100 (ou presque) en culture et en soins\n')
    for code, d in detail.items():
        if 'village à 100' in d['pourquoi']:
            g = ign[code]
            m = d['soins_moities']
            cult = ' ; '.join(f"{NOMS[s]} {g['temps_site'][s]}/{g['temps_ign'][s]} ({g['vers'][s]['libcom'].title()})" for s in NOMS if s in g['vers'])
            print(f"- {d['nom']} ({code}), {d['population']} hab. : culture {g['culture_site']} / IGN {g['culture_ign']} ({court(g['cote_culture'])}) · soins {g['soins_site']} (APL {m['apl']} + temps {m['temps']}) / IGN {g['soins_ign']} ({court(g['cote_soins'])}) · rangs Drees {d['rangs']} · dans la commune : commerces {d['servi']['commerces']}, services {d['servi']['services']}, restaurants {d['servi']['restaurants']} · culture site/IGN min : {cult}")

    print('\n## Comptes\n')
    for titre, codes in (('7 connues', [x['code'] for x in listes['connues']]),
                         ('10 premières', [x['code'] for x in listes['premieres']]),
                         ('10 moins peuplées', [x['code'] for x in listes['moinsPeuplees']])):
        avec = [(detail[c]['nom'], drapeaux(c)) for c in codes if drapeaux(c) != 'aucun']
        print(f"{titre} : {len(avec)} commune(s) avec au moins un drapeau sur {len(codes)}")
        for nom, d in avec:
            print(f"    {nom} : {d}")


if __name__ == '__main__':
    main(sys.argv[1])
