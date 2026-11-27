# Vie locale
2026-11-27 · validée · Pour les agents : [détails](details.md) · [critères](acceptance.json) · [mesures](mesures.md)

**En une phrase** : on garde les communes dont la vie locale ressemble à ce qu'on cherche (commerces, restaurants, services du quotidien, culture, soins, âge des habitants), et chaque fiche donne ces six repères.
**Pourquoi** : D (2026-11-26) demande « de bonnes infrastructures » et la bibliothèque ; les temps de « Services » disent « accessible », pas « vivant ». Découpage et pondérations : texte de Vincent du 2026-11-27.
**C'est réussi si** : en ligne, « Commerces : Diversifiée » garde Auch et Mende (100), écarte Saint-Véran (30) ; « Restaurants : 10 » garde Chamonix (104), écarte Saint-Véran (9) ; « Âge moyen sous 42 ans » garde Bordeaux (37,8), écarte Auch (45,3) ; la fiche d'Auch dit Commerces 100, Restaurants 42, Services 100, Âge moyen 45,3 ans.

**Ce qu'on voit** : dans « Vie locale », six lignes de plus à trois pastilles ; dans la fiche, un bloc de six lignes ; trois mentions.

**Décisions à valider**
- **D1** — Six réglages : commerces alimentaires, restaurants, services de proximité, culture, soins, âge moyen ; le supermarché reste dans « Services ». *Pourquoi* : Vincent ; le déplacer coûtait 3 critères et 2 tests. *Écarté* : bars (aucune source publique) ; sport et loisirs.
- **D2** — Filtres seuls, le classement ne change pas ; sans chiffre, la commune reste ; sans habitant, elle est écartée. *Pourquoi* : comme tous les critères depuis loyer-mer. *Écarté* : note globale pondérée (§ 6 du texte).
- **D3** — Commerces, restaurants, services : présents **dans la commune** (base des équipements 2025 de l'Insee), sans rapport au nombre d'habitants. *Pourquoi* : dit si le bourg vit ; par habitant, les hameaux passent devant les villes ([mesures](mesures.md)). *Écarté* : temps en voiture ; près de la mairie ; densité.
- **D4** — Commerces et services : note sur 100, somme des poids des sortes présentes (table en R65 : poids de Vincent, la pharmacie allant aux soins et ses 20 points à la poste, au coiffeur, à la banque et au fleuriste) ; niveaux « Limitée » 30, « Satisfaisante » 60, « Diversifiée » 75. *Pourquoi* : plus de poids aux commerces de base. *Écarté* : nombre de sortes sans poids ; une case par commerce.
- **D5** — Restaurants traditionnels seulement, « au moins 1 / 3 / 10 » (14 066 / 5 062 / 1 598 communes). *Pourquoi* : l'Insee sépare la restauration rapide. *Écarté* : tous les restaurants ; une seule case.
- **D6** — Culture : temps en voiture (règle de Services), six sortes pondérées × un coefficient qui baisse avec le temps, nul au-delà de 45 min (poids et paliers du texte de Vincent, R66) ; niveaux 30 / 60 / 75 ; une sorte sans temps chez l'Insee compte par présence. *Pourquoi* : on va au cinéma de la ville voisine. *Écarté* : présence seule.
- **D7** — Soins : une note sur 100, moitié APL de la Drees 2024 (généralistes de 65 ans ou moins, dentistes, infirmiers, kinés), chaque profession comptée par son **rang parmi les Français**, moitié temps en voiture (pharmacie, laboratoire, dix spécialistes, deux grilles du texte de Vincent : R66) ; sans APL, pas de note ; niveaux 30 / 60 / 75 (« Bonne » plutôt que « Diversifiée », H212). Urgences et médecin restent dans « Services ». *Pourquoi* : l'APL dit s'il y a assez de médecins, le temps où sont les spécialistes ; le rang est lisible et insensible aux extrêmes. *Écarté* : APL brute avec seuils ; tous les généralistes (la Drees titre sur les 65 ans ou moins) ; sages-femmes.
- **D8** — Âge moyen (recensement 2023), « sous 38 / 42 / 50 ans » (2 001 / 10 776 / 29 981 communes ; Français : 42,0). *Pourquoi* : Vincent. *Écarté* : part des 25-39 ans ; 35 et 60 ans (254 villages ; tout sauf 164).
- **D9** — Fiche : une ligne par réglage, valeur et libellé, sans détail. *Pourquoi* : Vincent. *Écarté* : détail replié ; tout visible.
- **D10** — Trois sources nouvelles, toutes en Licence Ouverte 2.0 : base des équipements 2025 et recensement 2023 (Insee), APL 2024 (Drees) ; les temps de culture et de soins viennent des fichiers déjà figés de services (H219) ; mentions de R70. *Pourquoi* : citer la source. *Écarté* : OpenStreetMap.
- **D11** — Une commune absente du fichier de la Drees (4 communes du Cantal rétablies après sa géographie) prend la valeur de la commune dont elle est issue. *Pourquoi* : comme l'emploi. *Écarté* : pas de chiffre.

**Pas maintenant** : bars, marchés, sport et loisirs, détail des sortes dans la fiche, note globale, « ville dortoir », sages-femmes, supermarché dans Vie locale.
**Hypothèses** : H211 à H228 dans [détails](details.md#hypothèses).
**Taille** : 8 règles (une trentaine de comportements, au-dessus du cadre perso), 20 critères, environ 8 tâches ; passe par /ui (courte).
**Le risque** : une note qui paraît fausse sur une commune connue (commerce d'un hameau compté dans une commune étendue ; soins ou culture à 100 dans un village). Tâche 0 : tableau de crédibilité sur 7 communes connues, les 10 premières en réglages extrêmes et les 1 % de notes les plus hautes des petites communes (H227), jugé par Vincent ; 2 communes ordinaires fausses → retour. Aussi : hauteur du panneau (H226), poids du fichier (H224).
**Questions ouvertes** : aucune.
