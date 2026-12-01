# Tâche 0d — vérification du tableau de crédibilité

2026-11-28, de 00:05 à 00:20 · vérificateur neuf, mission : réfuter [credibilite-vie-locale.md](../credibilite-vie-locale.md) · rien corrigé, rien commité.

## Verdict : non confirmé

**La conclusion qui a servi à la décision tient** : 2 des 7 communes connues sont de l'autre côté d'une pastille (Mende, soins 77 contre 74 ; Saint-Véran, 9 restaurants contre 11), et pas une de plus. Les valeurs « site », les listes, les comptes (642, 665, 23 sur 458, Krautwiller 99) sont justes, recomptés par un calcul à part.

**Deux affirmations chiffrées sont réfutées**, toutes deux hors de cette conclusion :

1. **Les chiffres « annuaire » sont trop hauts.** Le tableau prend le total rendu par l'Annuaire des entreprises (`total_results`). Ce total compte les entreprises actives qui ont eu un établissement dans la commune, **même fermé depuis**. En ne gardant que les établissements ouverts dans la commune :

   | Commune | Tableau | Ouverts dans la commune | Ce que ça change |
   |---|---:|---:|---|
   | Saint-Véran (05157), restaurants | 8 | **6** | Rien sur la pastille (toujours sous 10). « 8 restaurants actifs » est faux. |
   | Farébersviller (57207), restaurants | 11 | **9** | **Change de côté** : l'annuaire dit 9, comme OpenStreetMap, sous « 10 ». Ce n'est pas un trou d'OpenStreetMap. Un restaurant a fermé le 01/09/2025. |
   | Mably (42127), presse | 1 | **0** | **Services non tranchés** : fermé le 31/01/2019. OpenStreetMap 65 + la librairie retrouvée (5 points) = 70, sous 75. |
   | Mably, restaurants | 17 | 12 | Rien (au-dessus de 10). |
   | Champniers (16078), restaurants | 22 | 17 | Rien. |
   | Joyeuse (07110), restaurants | 14 | 11 | Rien. |
   | Germ (65199), restaurants | 15 | 12 | Rien. |
   | Remoulins (30212), pressing | 1 | 0 | Rien (la presse retrouvée suffit : 80). |

   Donc « 14 valeurs d'OpenStreetMap, dont **12** trous d'OpenStreetMap » devient **10 trous établis, 2 non établis** (restaurants de Farébersviller, services de Mably), plus les 2 non tranchés de Corse.

2. **« 40 même côté, 2 autre côté » compte comme « même côté » les 4 âges non tranchés.** Avec la règle écrite dans le tableau (un seuil à moins de 1,5 an reste non tranché), le compte est **36 même côté, 4 non tranchées, 2 autre côté**. Le tableau le dit à la ligne suivante, mais le total de tête est faux à la lettre. Aucune valeur n'a été rangée « même côté » alors qu'elle franchit un seuil.

## Ce qui a été vérifié

| # | Vérification | Résultat | Preuve |
|---|---|---|---|
| 1 | Sources rouvertes (GET) | 40 réponses lues (13 sources dans le tableau plus bas), toutes répondent ; Insee, site du village et IGN disent ce que le tableau leur fait dire ; les totaux de l'annuaire sur-comptent (plus haut) | [T0d-verif-liens.txt](../captures/T0d-verif-liens.txt) |
| 2 | Compte des pastilles des 7 communes | 2 « autre côté » : juste. 40 « même côté » : 36 + 4 non tranchées | [T0d-verif-pastilles.txt](../captures/T0d-verif-pastilles.txt) |
| 3 | Valeurs « site » des 7 communes | Égales à `public/data/vie-locale.json`, 42 sur 42 ; égales aussi aux relevés | même fichier |
| 4 | Les 10 premières au prix de départ | Le script appelle bien `evaluer`, `communeDeLigne`, `joindreAchats`, `lireVieLocale` sur les vrais fichiers, après avoir écarté d'après le fichier. Relancé hors du dépôt sur le code de HEAD : sortie identique, 158 lignes. Calcul à part : mêmes 10 communes, 642 classées, scores de 63,8 à 59,3, décroissants | [T0d-verif-listes.txt](../captures/T0d-verif-listes.txt), [T0d-verif-recompte.txt](../captures/T0d-verif-recompte.txt) |
| 5 | Loyer « Sans limite » | 665 communes, aucune sous 1 000 habitants, mêmes 10 moins peuplées (Cargèse 1 150 → Remoulins 2 278) | T0d-verif-recompte.txt |
| 6 | Petites communes | 18 246 communes, 1 % = 182 ; les six lots et leurs 18 cas sont justes ; culture à 100 : 23 sur 458 ; soins : Krautwiller, 99, seule à ce niveau | T0d-verif-recompte.txt |
| 7 | Retraits et git | Fichier des retraits : l'en-tête seul. `git diff --quiet 8c58084..HEAD -- public/data scripts/data src tests docs/specs` : 0 ; les 34 fichiers changés sont dans `docs/` | [T0d-verif-git.txt](../captures/T0d-verif-git.txt) |

## Les sources rouvertes

| Partie | Source | Le tableau lui fait dire | La page dit |
|---|---|---|---|
| 7 connues | [Fiche Insee de Mende](https://www.insee.fr/fr/statistiques/2011101?geo=COM-48095) | 12 464 habitants, tranches 1 879 / 1 937 / 2 022 / 2 349 / 1 615 / 1 735 / 927 | Pareil (hommes + femmes du tableau POP T4) |
| 7 connues | [Restaurants du site de Saint-Véran](https://www.saintveran.com/commerces-et-services/restaurants/) | 4, dont un refuge d'altitude | Pareil : Refuge de la Blanche, Le Grand Tétras, La Marmotte, La Baïta du Loup. C'est le site d'une association (« Les amis de Saint-Véran »), pas celui de la mairie |
| 7 connues | Annuaire, Saint-Véran, restauration traditionnelle | 8 restaurants actifs | Total 8, mais **6 ouverts dans la commune** |
| 7 connues | Itinéraire IGN, mairie de Mende → laboratoire, → cardiologue de Marvejols | 9 min (8,7) ; 33 min (32,8) | 8,67 min et 3,0 km ; 32,8 min et 27,7 km |
| Extrêmes | Annuaire, Mably, restaurants | 17 | Total 17, 12 ouverts |
| Extrêmes | Annuaire, Champniers, boucherie | 0 active ; fermées non cherchées | 0 active. Fermées cherchées ici : **une boucherie fermée le 30/06/2025** |
| Extrêmes | Annuaire, Farébersviller, restaurants | 11 | Total 11, **9 ouverts** |
| Extrêmes | Annuaire, Mably, presse | 1 | Total 1, **0 ouvert** |
| Extrêmes | Itinéraire IGN, Farébersviller → cinéma | 13 min | 12,6 min (Freyming-Merlebach) |
| Petites | Annuaire, Curel, boulangerie, fermées comprises | 0 | 0 |
| Petites | Annuaire, Germ, restaurants | 15 | Total 15, 12 ouverts |
| Petites | [Fiche Insee de Baulny](https://www.insee.fr/fr/statistiques/2011101?geo=COM-55033) | 8 enfants sur 19 habitants | Pareil : 8 moins de 15 ans sur 19 |
| Corse | Annuaire, Cargèse, restaurants | 0 (annuaire muet) | 0 |

## Remarques

- **Champniers, boucherie « douteuse »** : la boucherie du site a très probablement existé, elle a fermé le 30/06/2025. La note de commerces serait 70 aujourd'hui, sous « Diversifiée ». Même cause à Farébersviller : le 10e restaurant a fermé le 01/09/2025. Le site sert la base des équipements 2025, qui ne voit pas ces fermetures.
- **L'annuaire filtre l'activité de l'entreprise, pas celle de l'établissement.** Contre-épreuve sur toute la section « hébergement et restauration » à Farébersviller et à Saint-Véran : 9 et 6 restaurants ouverts, aucun de plus.
- **OpenStreetMap n'a pas été rouvert** : la requête a été refusée par le système de permissions de la session, je ne l'ai pas retentée. Les 11 restaurants de Saint-Véran dans OpenStreetMap restent ceux du relevé du premier constructeur (10 nommés, 1 sans nom).
- Les autres chiffres « annuaire » du tableau (une trentaine) n'ont pas été recomptés un par un : chacun est à lire comme un maximum.
- La vérification 4 a été faite sur le code de HEAD extrait dans le scratchpad : pendant ce temps, `src/domain/` était en cours de modification par la tâche 1.
- Non vérifié : les comptes du coiffeur (2 917, 657, 10, 1), l'écart d'ensemble IGN (901 temps), les praticiens de la base des équipements.

## Fichiers

Sorties : `captures/T0d-verif-recompte.txt`, `T0d-verif-listes.txt`, `T0d-verif-pastilles.txt`, `T0d-verif-liens.txt`, `T0d-verif-git.txt`. Scripts jetables et pages téléchargées : dans le scratchpad de la session, hors du dépôt.
