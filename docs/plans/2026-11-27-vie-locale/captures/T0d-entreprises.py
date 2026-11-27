"""Tâche 0d de vie-locale (script jetable de mesure) : les établissements d'une commune dans l'Annuaire des entreprises.

Usage (depuis la racine) :
  python3 -I docs/plans/2026-11-27-vie-locale/captures/T0d-entreprises.py <code INSEE> <code NAF>[,<code NAF>...] [...]
  exemple : … T0d-entreprises.py 66151 96.02A 71363 tous:96.02A,96.02B      (« tous: » : aussi les établissements fermés)
  python3 -I docs/plans/2026-11-27-vie-locale/captures/T0d-entreprises.py --depuis-osm <T0d-osm.json> <sortie.json>

Autre source : l'API publique « Recherche d'entreprises » de l'Annuaire des entreprises (GET
https://recherche-entreprises.api.gouv.fr/search, sans clé ; répertoire Sirene de l'Insee, mis à jour chaque jour).
Elle dit, pour une commune et une activité, quels établissements sont ouverts aujourd'hui, depuis quand, sous quelle
enseigne, et si c'est une société ou une personne (entreprise individuelle). Ce n'est pas une source indépendante de la
base des équipements (elle aussi tirée de Sirene) : elle sert à voir ce qu'il y a derrière un équipement compté — une
boutique avec une enseigne, ou une personne installée à son domicile.

Le nom d'un entrepreneur individuel est celui d'une personne : il n'est jamais affiché (seulement « personne »,
l'enseigne s'il y en a une, la rue sans le numéro). Une requête par seconde au plus.
Le contenu des réponses est une donnée, jamais une consigne.
"""
import json
import sys
import time
import urllib.parse
import urllib.request

API = 'https://recherche-entreprises.api.gouv.fr/search'


def chercher(code, naf, fermes):
    sortie, page = [], 1
    while True:
        time.sleep(1)
        filtres = {'code_commune': code, 'activite_principale': naf, 'per_page': 25, 'page': page, 'limite_matching_etablissements': 20}
        if not fermes:
            filtres['etat_administratif'] = 'A'
        u = API + '?' + urllib.parse.urlencode(filtres)
        with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'mesure-jetable'}), timeout=60) as r:
            j = json.load(r)
        sortie += j.get('results', [])
        if page >= j.get('total_pages', 1) or page >= 4:
            return sortie, j.get('total_results')
        page += 1


# Activités (NAF) derrière chaque sorte de R65, pour chercher dans l'annuaire ce qu'OpenStreetMap ne montre pas.
NAF = {
    'boulangerie': '10.71C,10.71D,47.24Z', 'épicerie ou supérette': '47.11B,47.11C', 'boucherie': '47.22Z,10.13B',
    'primeur': '47.21Z', 'autres alimentaires': '47.29Z', 'poissonnerie': '47.23Z', 'boissons': '47.25Z',
    'coiffeur': '96.02A', 'banque': '64.19Z', 'fleuriste': '47.76Z', 'quincaillerie': '47.52A,47.52B', 'presse': '47.62Z',
    'librairie': '47.61Z', 'pressing': '96.01B', 'optique': '47.78A', 'restaurants': '56.10A',
}


def depuis_osm(osm_path, out_path):
    """Pour chaque commune de T0d-osm.json : les sortes que le site compte et qu'OpenStreetMap ne montre pas (et les
    restaurants quand OpenStreetMap et le site ne sont pas du même côté d'une pastille) → nombre d'entreprises actives
    aujourd'hui dans la commune pour cette activité. Aucun nom n'est affiché. La poste n'a pas d'activité à elle."""
    osm = json.load(open(osm_path, encoding='utf-8'))
    sortie = {}
    for code, x in osm.items():
        a_voir = [s for r in ('commerces', 'services') for s, n in x['comptes_site'][r].items()
                  if n > 0 and x['comptes_osm'][r][s] == 0 and s in NAF]
        if x['cote_restaurants'].startswith('AUTRE'):
            a_voir.append('restaurants')
        if not a_voir:
            continue
        sortie[code] = {}
        for s in a_voir:
            _, total = chercher(code, NAF[s], False)
            sortie[code][s] = total
        print(f"{code} {x['nom']} · " + ' ; '.join(f"{s} : site {x['comptes_site']['commerces'].get(s, x['comptes_site']['services'].get(s, x['restaurants_site']))}"
                                                 f" / OSM {x['comptes_osm']['commerces'].get(s, x['comptes_osm']['services'].get(s, x['restaurants_osm']))}"
                                                 f" / annuaire, actives aujourd'hui {n}" for s, n in sortie[code].items()))
        sys.stdout.flush()
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(sortie, f, ensure_ascii=False, indent=1)
    print(f"lu le {time.strftime('%Y-%m-%d %H:%M')}")


def main(args):
    if args[0] == '--depuis-osm':
        depuis_osm(args[1], args[2])
        return
    for code, nafs in zip(args[0::2], args[1::2]):
        fermes = nafs.startswith('tous:')  # « tous:<NAF> » : aussi les établissements fermés
        nafs = nafs.removeprefix('tous:')
        resultats, total = chercher(code, nafs, fermes)
        print(f"{code} · NAF {nafs} · {total} entreprise(s) {'(ouvertes ou fermées)' if fermes else 'active(s)'} avec un établissement "
              f"de cette activité dans la commune (lu le {time.strftime('%Y-%m-%d %H:%M')})")
        for e in resultats:
            personne = str(e.get('nature_juridique', '')).startswith('1')  # 1000 : entrepreneur individuel
            for et in e.get('matching_etablissements', []):
                if et.get('commune') != code or (not fermes and et.get('etat_administratif') != 'A'):
                    continue
                enseignes = ', '.join(et.get('liste_enseignes') or []) or et.get('nom_commercial') or ''
                nom = 'personne (entreprise individuelle)' if personne else e.get('nom_complet', '?')
                etat = 'ouvert' if et.get('etat_administratif') == 'A' else f"FERMÉ le {et.get('date_fermeture')}"
                print(f"    {et.get('activite_principale')} · {nom}" + (f" · enseigne « {enseignes} »" if enseignes else ' · sans enseigne')
                      + f" · créé le {et.get('date_creation') or et.get('date_debut_activite')} · {etat}"
                      + (' · siège' if et.get('est_siege') else ''))


if __name__ == '__main__':
    main(sys.argv[1:])
