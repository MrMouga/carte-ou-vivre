"""Tâche 0c de vie-locale (script de preuve) : les quatre colonnes déjà servies (commerces, restaurants, services, âge),
les codes et l'âge moyen des Français n'ont pas changé d'une valeur entre le fichier de la tâche 0b (commit 946e526) et
le fichier d'aujourd'hui ; les colonnes culture et soins, elles, sont remplies.

Usage : python3 -I docs/plans/2026-11-27-vie-locale/captures/T0c-comparer-colonnes.py
"""
import json
import os
import subprocess

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..')
AVANT = '946e526'  # feat(vie-locale): tâche 0b
FICHIER = 'public/data/vie-locale.json'

avant = json.loads(subprocess.run(['git', '-C', ROOT, 'show', f'{AVANT}:{FICHIER}'], capture_output=True, check=True).stdout)
apres = json.load(open(os.path.join(ROOT, FICHIER), encoding='utf-8'))

print(f'avant : {FICHIER} du commit {AVANT} ; après : le fichier du dossier de travail')
print(f'clés avant : {list(avant)}')
print(f'clés après : {list(apres)}')
differences = 0
for cle in ('codes', 'commerces', 'restaurants', 'services', 'age'):
    n = sum(1 for a, b in zip(avant[cle], apres[cle]) if a != b) + abs(len(avant[cle]) - len(apres[cle]))
    differences += n
    print(f'{cle} : {len(avant[cle])} valeurs avant, {len(apres[cle])} après, {n} différence(s)')
n = int(avant['age_france'] != apres['age_france'])
differences += n
print(f"age_france : {avant['age_france']} avant, {apres['age_france']} après, {n} différence(s)")
for cle in ('culture', 'soins'):
    print(f'{cle} : {sum(1 for v in avant[cle] if v is not None)} valeurs avant, '
          f'{sum(1 for v in apres[cle] if v is not None)} après ({sum(1 for v in apres[cle] if v is None)} sans chiffre)')
print('RÉSULTAT : ' + ('codes, commerces, restaurants, services, âge et âge des Français identiques, valeur pour valeur'
                       if differences == 0 else f'{differences} DIFFÉRENCE(S)'))
raise SystemExit(0 if differences == 0 else 1)
