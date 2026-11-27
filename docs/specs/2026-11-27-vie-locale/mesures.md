# Mesures — vie locale
2026-11-27 · mesures faites pendant /spec sur les fichiers de H218 à H220, à refaire en tâche 0 sur les fichiers figés (mêmes empreintes : mêmes comptes attendus). Ce fichier fait foi pour les comptes ; D5, D8 et AC-20 les recopient.

## Sources lues
- Base permanente des équipements 2025, `BPE25.zip` (H219) : 2 921 770 équipements, 235 sortes ; outre-mer écarté par le département ; arrondissements de Paris, Lyon et Marseille rattachés à leur ville ; une commune compte une sorte si elle a au moins un équipement de cette sorte (R65). La liste des 235 sortes avec le nombre de communes de métropole qui en ont au moins une a été donnée à Vincent (fichier `equipements-insee-2025.csv`, non versionné).
- Liste des sortes `TYPEQU_2025.csv` (H214).
- APL aux médecins généralistes 2024, Drees (H220), feuille « APL 2024 ».
- Recensement 2023, population par âge (H218).
- Non mesurés (tâche 0) : temps de culture et de soins (lecture des 14 Go), APL des dentistes, infirmiers et kinés.

**Corrigé le 2026-11-27 en /build (tâche 0b, vérifié par deux recalculs)** : les comptes « communes avec au moins un » **par sorte** de ce fichier (commerces ci-dessous, culture et soins plus bas) comptent les 45 arrondissements de Paris, Lyon et Marseille un par un, contrairement à ce que dit la ligne ci-dessus ; avec les arrondissements rattachés à leur ville, ils valent 33 à 42 de moins (boulangerie 12 572, épicerie 7 751, supérette 2 537, boucherie 6 835, boissons 3 582, primeur 2 782, autres 4 047, poissonnerie 1 236). Aucun critère ni contrôle ne les cite. Les comptes **par note** et **par seuil** et les valeurs des communes connues, eux, rattachent bien les arrondissements : ce sont eux que la tâche 0b a retrouvés à l'identique.

## Commerces alimentaires (D4), communes dont la note atteint le niveau, sur 34 746
| Sorte | Communes avec au moins un |
|---|---:|
| Boulangerie-pâtisserie (B207) | 12 614 |
| Épicerie ou supérette (B201, B202) | environ 8 500 (7 793 épiceries, 2 579 supérettes) |
| Boucherie charcuterie (B204) | 6 877 |
| Commerce de boissons (B209) | 3 622 |
| Fruits et légumes (B208) | 2 824 |
| Autres commerces alimentaires (B210) | 4 089 |
| Poissonnerie (B206) | 1 269 |

| Note | 0 | ≥ 30 (Limitée) | ≥ 60 (Satisfaisante) | ≥ 75 (Diversifiée) |
|---|---:|---:|---:|---:|
| Communes | 18 532 | 14 419 | 7 041 | 4 490 |

Communes connues : Auch, Le Havre, Les Sables-d'Olonne, Mende, Bordeaux, Paris 100 ; Chamonix-Mont-Blanc 85 (sans primeur ni poissonnerie) ; Saint-Véran 30 (une épicerie).

Écarté (D3) : densité pour 1 000 habitants — Saint-Véran 12,5, Chamonix 4,4, Paris 3,2, Auch 2,4, Le Havre 1,8 ; les plus denses sont des villages de 20 à 50 habitants avec une boulangerie (Pennes-le-Sec, Parata, Jurvielle).

## Services de proximité (D4, pharmacie retirée, poids de Vincent redistribués)
| Note | 0 | ≥ 30 | ≥ 60 | ≥ 75 |
|---|---:|---:|---:|---:|
| Communes | 14 888 | 11 895 | 4 687 | 3 107 |

Communes connues : Auch, Mende, Chamonix 100 ; Saint-Véran 20 (un coiffeur). Variante écartée (poste 20, banque 15, presse 15, fleuriste 10, coiffeur 15) : ≥ 60 : 4 359.

## Restaurants traditionnels (D5, A504 en 5610A)
Communes avec au moins n : 1 → 14 066 ; 2 → 7 525 ; 3 → 5 062 ; 5 → 3 099 ; 10 → 1 598 ; 20 → 791 ; 50 → 284. Tous restaurants confondus (restauration rapide comprise, écarté) : au moins 1 → 18 836.

Communes connues : Paris 12 553, Bordeaux 953, Le Havre 255, Les Sables-d'Olonne 129, Chamonix-Mont-Blanc 104, Auch 42, Mende 22, Saint-Véran 9.

## Culture (D6), présence dans la commune seulement (plancher, avant les temps)
Communes avec au moins un : bibliothèque 13 861 ; cinéma 1 607 ; exposition et médiation culturelle 1 378 ; arts du spectacle 773 ; espace remarquable et patrimoine 493 ; conservatoire 425. Note par présence seule (coefficient 100 % si présent, 0 sinon) : 0 → 20 472 communes ; ≥ 30 → 2 443 ; ≥ 60 → 944 ; ≥ 75 → 568. Les temps en voiture de la tâche 0 relèvent ces comptes.

Connues (présence seule) : Le Havre, Bordeaux 100 ; Auch, Mende 95 ; Les Sables-d'Olonne 75 ; Chamonix 70 ; Saint-Véran 25.

## Soins (D7), présence dans la commune (information, avant les temps)
Pharmacie 8 048 ; laboratoire 2 229 ; généraliste 8 749 ; dentiste 5 798 ; infirmier 11 642 ; kiné 9 597 ; cardiologue 1 254 ; ophtalmologue 1 238 ; psychiatre 1 205 ; radiologue 1 072 ; gynécologue 914 ; pédiatre 864 ; dermatologue 803 ; ORL 662 ; gastro-entérologue 638 ; pneumologue 491.

## APL aux médecins généralistes 2024 (H217, H220)
34 890 lignes ; 34 736 communes de la carte avec une valeur ; 112 codes hors carte (outre-mer et anciens codes) ; aucune valeur vide. Déciles des communes (tous âges) : 1,39 ; 1,88 ; 2,24 ; 2,55 ; 2,84 ; 3,14 ; 3,47 ; 3,87 ; 4,48 ; min 0 (Armix, Échallon, Lélex, Mijoux, Plagne, Châtelperron), max 23,9 (Montgenèvre). Moyenne pondérée par la population totale : 3,71 ; par la population standardisée : 3,62 ; la Drees titre 3,3 sur les généralistes de 65 ans ou moins (colonne retenue par D7).

Rang parmi les Français (tous âges, à refaire en tâche 0 sur les 65 ans ou moins) : Chamonix-Mont-Blanc 97,2 (APL 6,27) ; Bordeaux 96,8 (6,25) ; La Rochelle 94,6 (5,80) ; Paris 89,5 (5,50) ; Marseille 86,1 (5,20) ; Nantes 76,1 (4,69) ; Lyon 74,0 (4,60) ; Toulouse 69,9 (4,41) ; Les Sables-d'Olonne 66,0 (4,21) ; Le Havre 52,0 (3,71) ; Auch 48,5 (3,57) ; Mende 30,6 (2,96) ; Tende 14,5 (2,35) ; Saint-Véran 3,4 (1,58). Une commune à la moyenne 3,3 aurait le rang 40.

## Âge moyen 2023 (H218)
34 746 communes présentes, 34 740 avec un âge (les 6 villages sans habitant n'en ont pas). Français : 42,0 ans. Déciles des communes : 39,0 ; 40,7 ; 41,9 ; 43,0 ; 44,1 ; 45,3 ; 46,7 ; 48,5 ; 51,2.

| Sous… | 35 | 36 | 38 | 40 | 42 | 45 | 50 | 55 | 60 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Communes | 254 | 556 | 2 001 | 5 389 | 10 776 | 19 953 | 29 981 | 33 720 | 34 576 |

**Recalé le 2026-11-27 en /breakdown** : le tableau ci-dessus compte sur l'âge exact. Sur la valeur servie (dixièmes, arrondie moitié vers le haut, strictement sous le seuil : R68), les comptes sont **1 946 sous 38 ans, 10 613 sous 42, 29 922 sous 50** ; ce sont eux que D8 et AC-20 citent et que la tâche 0b contrôle. De même, les comptes « à 0 » des commerces (18 532) et des services (14 888) comprennent les 6 villages sans habitant, qui sont `null` dans le fichier : 18 526 et 14 882 à 0.

Connues : Toulouse 36,2 ; Rennes 36,3 ; Nantes 36,9 ; Lyon 37,5 ; Bordeaux 37,8 ; Versailles 40,0 ; Marseille 40,6 ; Paris 40,6 ; Le Havre 40,8 ; Perpignan 42,1 ; Mende 42,2 ; Bayonne 42,7 ; Nice 43,1 ; Toulon 43,2 ; La Rochelle 43,4 ; Chamonix-Mont-Blanc 45,0 ; Auch 45,3 ; Saint-Véran 51,1 ; Les Sables-d'Olonne 53,3. Extrêmes : villages de moins de 150 habitants de 28 à 31 ans et de 68 à 74 ans ; communes de 5 000 habitants ou plus les plus jeunes : Fleury-Mérogis 30,9, Montévrain 32,3, Lieusaint 32,3, Cergy 32,6.

## Valeurs à contrôler en tâche 0
- Les comptes ci-dessus, à l'identique (mêmes fichiers, mêmes règles).
- Sortes sans temps dans les fichiers des 14 Go (H216) : à lister ; D6 s'applique.
- Poids du fichier servi (H224) et hauteur du panneau à 390 px (H226).
- Tableau de crédibilité de H227.
