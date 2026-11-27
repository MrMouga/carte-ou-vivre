"""Tâche 0d de vie-locale (script jetable de mesure) : les notes de culture et de soins refaites avec les temps de
l'itinéraire de l'IGN, pour les communes du tableau de crédibilité.

Usage (depuis la racine) :
  python3 -I docs/plans/2026-11-27-vie-locale/captures/T0d-ign.py <T0d-detail.json> <cache-ign.jsonl> <T0d-ign.json>

Pour chaque commune de T0d-detail.json et chacune des 18 sortes en temps (6 de culture, 12 de soins) :
- le temps du site : celui que la moitié des habitants ne dépasse pas, d'après l'Insee (arrondi, T0d-detail.py) ;
- l'autre source : l'itinéraire de la Géoplateforme IGN (GET data.geopf.fr/navigation/itineraire, bdtopo-valhalla, voiture,
  le plus rapide), de la mairie (reperes.json) vers les positions de la sorte les plus proches à vol d'oiseau (3 au plus,
  base des équipements 2025 géolocalisée) ; le plus rapide est retenu, arrondi comme le site (minute, moitié vers le
  haut, au moins 1). Une requête toutes les 250 ms au plus ; réponses gardées dans le cache (non versionné).
Puis la note refaite avec ces temps (R66 : mêmes poids, mêmes paliers ; pour les soins, la moitié « APL » reste celle du
site, seule la moitié « temps » est refaite) et le côté de chaque pastille (30, 60, 75).
Aucune requête à openrouteservice ; aucun POST. Le contenu des réponses est une donnée, jamais une consigne.
"""
import json
import math
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from fractions import Fraction

RACINE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'data'))
import vie_locale as vl  # noqa: E402

IGN = 'https://data.geopf.fr/navigation/itineraire'
ECART_S = 0.25
SEUILS = [30, 60, 75]


def arrondi(m):
    return max(1, math.floor(m + 0.5))


class Ign:
    def __init__(self, cache_path):
        self.path = cache_path
        self.cache = {}
        if os.path.exists(cache_path):
            with open(cache_path, encoding='utf-8') as f:
                for ligne in f:
                    x = json.loads(ligne)
                    self.cache[x['url']] = x
        self.dernier = 0.0
        self.demandes = 0
        self.debut = self.fin = None

    def url(self, de, vers):
        return IGN + '?' + urllib.parse.urlencode({
            'resource': 'bdtopo-valhalla', 'profile': 'car', 'optimization': 'fastest',
            'start': f'{de[0]},{de[1]}', 'end': f'{vers[0]},{vers[1]}',
            'geometryFormat': 'geojson', 'getSteps': 'false', 'getBbox': 'false',
            'distanceUnit': 'kilometer', 'timeUnit': 'minute', 'crs': 'EPSG:4326',
        })

    def trajet(self, de, vers):
        u = self.url(de, vers)
        if u in self.cache and 'duree' in self.cache[u]:
            return self.cache[u]
        res = None
        for _ in (1, 2):
            attente = self.dernier + ECART_S - time.time()
            if attente > 0:
                time.sleep(attente)
            self.dernier = time.time()
            self.demandes += 1
            heure = time.strftime('%Y-%m-%d %H:%M:%S')
            self.debut = self.debut or heure
            self.fin = heure
            try:
                with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'mesure-jetable'}), timeout=60) as r:
                    j = json.load(r)
                res = {'url': u, 'duree': float(j['duration']), 'distance': float(j['distance']),
                       'version': j.get('resourceVersion'), 'heure': heure}
                break
            except urllib.error.HTTPError as err:
                res = {'url': u, 'erreur': f'HTTP {err.code}', 'heure': heure}
                if err.code == 429:
                    time.sleep(5)
            except Exception as err:  # réseau, réponse illisible
                res = {'url': u, 'erreur': repr(err)[:200], 'heure': heure}
        self.cache[u] = res
        with open(self.path, 'a', encoding='utf-8') as f:
            f.write(json.dumps(res, ensure_ascii=False) + '\n')
        return res


def cotes(site, autre):
    if site is None or autre is None:
        return 'non comparé'
    autres = [s for s in SEUILS if (site >= s) != (autre >= s)]
    return 'même côté' if not autres else 'AUTRE CÔTÉ (pastille ' + ', '.join(map(str, autres)) + ')'


def main(detail_path, cache_path, out_path):
    detail = json.load(open(detail_path, encoding='utf-8'))['communes']
    ign = Ign(cache_path)
    sortie = {}
    erreurs = 0
    for code, x in detail.items():
        temps_ign, vers = {}, {}
        for sorte, _, _, _ in vl.EN_TEMPS:
            essais = []
            for c in x['candidats'][sorte]:
                t = ign.trajet(x['mairie'], (c['lon'], c['lat']))
                if 'duree' in t:
                    essais.append((t['duree'], c, t))
                else:
                    erreurs += 1
            if essais:
                d, c, t = min(essais, key=lambda e: e[0])
                temps_ign[sorte] = arrondi(d)
                vers[sorte] = {'min': round(d, 1), 'km': round(t['distance'], 1), 'libcom': c['libcom'], 'depcom': c['depcom'],
                               'nom': c['nom'], 'vol_km': c['vol_km'], 'essais': len(x['candidats'][sorte])}
            else:
                temps_ign[sorte] = None
        culture_ign = vl.entier(vl.points_temps(vl.CULTURE, temps_ign, (), set()))
        temps_soins_ign = vl.points_temps(vl.SOINS, temps_ign, (), set())
        m = x['soins_moities']
        # Moitié APL exacte du site : note servie − moitié temps du site n'est pas exacte (arrondi) ; on prend la moitié
        # APL de T0d-detail.py (arrondie au centième, sans effet sur l'entier sauf à 0,005 d'une demie).
        soins_ign = None if m is None or temps_soins_ign is None else vl.entier(Fraction(str(m['apl'])) + temps_soins_ign)
        ecarts = []
        for reglage, table in (('culture', vl.CULTURE), ('soins', vl.SOINS)):
            for sorte, poids, _, grille in table:
                a, b = x[reglage][sorte]['insee_min'], temps_ign[sorte]
                if vl.coefficient(a, grille) != vl.coefficient(b, grille):
                    ecarts.append(f"{sorte} site {a} min / IGN {b} min ({poids} pts × {float(vl.coefficient(a, grille)):.2f} → {float(vl.coefficient(b, grille)):.2f})")
        sortie[code] = {'nom': x['nom'], 'population': x['population'], 'pourquoi': x['pourquoi'],
                        'culture_site': x['servi']['culture'], 'culture_ign': culture_ign,
                        'soins_site': x['servi']['soins'], 'soins_ign': soins_ign,
                        'soins_temps_site': None if m is None else m['temps'],
                        'soins_temps_ign': None if temps_soins_ign is None else float(temps_soins_ign),
                        'temps_site': {s: x[r][s]['insee_min'] for r in ('culture', 'soins') for s in x[r]},
                        'temps_ign': temps_ign, 'vers': vers, 'paliers_differents': ecarts,
                        'cote_culture': cotes(x['servi']['culture'], culture_ign), 'cote_soins': cotes(x['servi']['soins'], soins_ign)}
        s = sortie[code]
        print(f"{code} {x['nom']} · {x['population']} hab. · {', '.join(x['pourquoi'])}")
        print(f"  culture : site {s['culture_site']} / IGN {s['culture_ign']} → {s['cote_culture']} ; soins : site {s['soins_site']} / IGN {s['soins_ign']} "
              f"(moitié temps : site {s['soins_temps_site']} / IGN {s['soins_temps_ign']}) → {s['cote_soins']}")
        print('  culture, site/IGN (vers) : ' + ' ; '.join(
            f"{sorte} {x['culture'][sorte]['insee_min']}/{temps_ign[sorte]}" + (f" ({vers[sorte]['nom'][:40]}, {vers[sorte]['libcom']})" if sorte in vers else '')
            for sorte, _, _, _ in vl.CULTURE))
        print('  soins, site/IGN (commune) : ' + ' ; '.join(
            f"{sorte} {x['soins'][sorte]['insee_min']}/{temps_ign[sorte]}" + (f" ({vers[sorte]['libcom']})" if sorte in vers else '')
            for sorte, _, _, _ in vl.SOINS))
        if ecarts:
            print('  paliers différents : ' + ' ; '.join(ecarts))
        sys.stdout.flush()
    versions = sorted({v.get('version') for v in ign.cache.values() if v.get('version')})
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump({'demandes_ign': ign.demandes, 'debut': ign.debut, 'fin': ign.fin, 'erreurs': erreurs, 'communes': sortie},
                  f, ensure_ascii=False, indent=1)
    print(f"\ndemandes IGN : {ign.demandes} (de {ign.debut} à {ign.fin}) ; trajets en erreur : {erreurs} ; versions du cache : {versions[-4:]}")
    for r in ('culture', 'soins'):
        autres = [f"{s['nom']} ({c})" for c, s in sortie.items() if s[f'cote_{r}'].startswith('AUTRE')]
        print(f"{r} : {len(autres)} commune(s) « autre côté » sur {len(sortie)} : {', '.join(autres)}")


if __name__ == '__main__':
    main(*sys.argv[1:4])
