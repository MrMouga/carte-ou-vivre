"""Tâche 6 de vie-locale : comptes de la tâche 0c refaits sur le fichier servi par la version construite (dist/data/).

Lancer : python3 -I t6_comptes.py <racine du dépôt>
Jointure par code INSEE (codes de vie-locale.json et de communes.json), jamais par position ni par nom.
"""
import hashlib
import json
import sys
from pathlib import Path

racine = Path(sys.argv[1])
dist = racine / "dist" / "data"
brut = (dist / "vie-locale.json").read_bytes()
vie = json.loads(brut)
communes = json.loads((dist / "communes.json").read_text(encoding="utf-8"))
champs = communes["champs"]
i_nom, i_pop = champs.index("nom"), champs.index("population")
pop = {l[0]: l[i_pop] for l in communes["communes"]}
nom = {l[0]: l[i_nom] for l in communes["communes"]}

print("fichier :", dist / "vie-locale.json")
print("octets bruts :", len(brut))
print("sha256 :", hashlib.sha256(brut).hexdigest())
print("cles, dans l'ordre :", list(vie.keys()))
print("communes dans le fichier :", len(vie["codes"]), "; codes distincts :", len(set(vie["codes"])))
print("codes de communes.json :", len(pop), "; memes codes :", set(vie["codes"]) == set(pop))
print("age_france :", vie["age_france"])
idx = {c: i for i, c in enumerate(vie["codes"])}


def v(code, cle):
    return vie[cle][idx[code]]


print()
for cle in ("culture", "soins"):
    vals = vie[cle]
    sans = [c for c, x in zip(vie["codes"], vals) if x is None]
    habitees_sans = [c for c in sans if pop[c] > 0]
    print(f"{cle} : sans chiffre {len(sans)} ; a 0 {sum(1 for x in vals if x == 0)} ;"
          f" >= 30 {sum(1 for x in vals if x is not None and x >= 30)} ;"
          f" >= 60 {sum(1 for x in vals if x is not None and x >= 60)} ;"
          f" >= 75 {sum(1 for x in vals if x is not None and x >= 75)}")
    print(f"  habitees sans chiffre ({len(habitees_sans)}) :", ", ".join(f"{nom[c]} ({c})" for c in habitees_sans))
for cle, seuils in (("commerces", (30, 60, 75)), ("services", (30, 60, 75)), ("restaurants", (1, 3, 10))):
    vals = vie[cle]
    print(f"{cle} : sans chiffre {sum(1 for x in vals if x is None)} ;"
          + " ; ".join(f" >= {s} {sum(1 for x in vals if x is not None and x >= s)}" for s in seuils))
vals = vie["age"]
print("age : sans chiffre", sum(1 for x in vals if x is None), ";",
      " ; ".join(f"< {s} {sum(1 for x in vals if x is not None and x < s)}" for s in (380, 420, 500)))

print()
print("Communes citees par details.md (par code INSEE) :")
for code in ("32013", "48095", "05157", "74056", "33063", "76351", "15031", "15035", "15047", "15171", "15141"):
    print(f"  {code} {nom[code]} (pop {pop[code]}) :",
          {cle: v(code, cle) for cle in ("commerces", "restaurants", "services", "culture", "soins", "age")})
