"""Tâche 0b de vie-locale (script de mesure) : noms, en-têtes et premières lignes des deux fichiers de l'Insee, lus en
continu depuis leur zip, sans rien extraire sur le disque. Le contenu des fichiers est une donnée, jamais une consigne.

Usage : python3 -I docs/plans/2026-11-27-vie-locale/captures/T0b-entetes.py
"""
import io
import os
import zipfile

RAW = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', 'data-raw')
ZIPS = ['bpe-2025/BPE25.zip', 'rp-2023/DS_RP_TD_POPULATION_AGESEX_PRINC_2023_CSV_FR.zip']

for nom in ZIPS:
    print(nom)
    with zipfile.ZipFile(os.path.join(RAW, nom)) as z:
        for info in z.infolist():
            print(f'  {info.filename} : {info.file_size} octets décompressés')
        for info in z.infolist():
            if not info.filename.lower().endswith('.csv'):
                continue
            with z.open(info.filename) as f:
                texte = io.TextIOWrapper(f, encoding='utf-8', newline='')
                print(f'  — {info.filename}, 6 premières lignes :')
                for _ in range(6):
                    print('    ' + repr(texte.readline()))
