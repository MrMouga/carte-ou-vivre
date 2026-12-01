# La vie locale est-elle crédible ? Les six valeurs confrontées à d'autres sources

2026-11-27 · tâche 0d de /build vie-locale · **à juger par Vincent** · Spec : « Le risque », H227 (amendée), H228 · Mesures faites le 2026-11-27 de 22:29 à 23:46 (premier constructeur jusqu'à 23:30, repris ensuite) · Détail complet, ligne par ligne : [captures/T0d-tableaux.txt](captures/T0d-tableaux.txt)

**Corrigé le 2026-12-01 d'après [taches/T0d-verification.md](taches/T0d-verification.md)** : les chiffres de l'Annuaire des entreprises comptaient des entreprises, même quand leur boutique de la commune avait fermé ; ils comptent maintenant les établissements ouverts dans la commune, relus le 2026-12-01 (Corse comprise, relue par code postal), si bien que « 12 trous d'OpenStreetMap et 2 non tranchés » devient « 11 trous établis et 3 non établis », et que le compte des 7 communes connues se lit 36 « même côté », 4 non tranchées, 2 « autre côté », au lieu de « 40 même côté ». **Aucune pastille des 7 communes connues ne change de côté** : le « 2 autre côté » de ta décision du 2026-11-28 (« continuer tel quel ») tient. Chaque correction, avant et après : [taches/T0d-corrections.md](taches/T0d-corrections.md) ; relevé : [captures/T0d-corr-annuaire.txt](captures/T0d-corr-annuaire.txt). Le détail de [captures/T0d-tableaux.txt](captures/T0d-tableaux.txt) et les relevés du 2026-11-27 gardent les anciens chiffres « annuaire ».

## En bref

- **7 communes connues, 42 valeurs : 36 « même côté », 4 non tranchées, 2 « autre côté » — dans 2 communes différentes. La condition d'arrêt de H227 (« 2 des 7 communes connues du mauvais côté d'une pastille ») est atteinte, comptée à la lettre.** Retour à toi avant de construire la page (ta réponse du 2026-11-28 : continuer tel quel).
  - **Mende, soins** : 77 sur le site (« Bonne » dès 75), **74** en refaisant la note avec les temps de l'itinéraire IGN. Aucun équipement ne manque : seuls les temps diffèrent (laboratoire 4 min / 9 min, cardiologue 25 / 33, dermatologue 28 / 37).
  - **Saint-Véran, restaurants** : 9 sur le site (sous « 10 »), **11** dans OpenStreetMap. Deux autres sources restent du côté du site : 6 restaurants ouverts dans l'Annuaire des entreprises, 4 sur la page « Restaurants » du site du village (tenu par l'association « Les amis de Saint-Véran », pas par la mairie).
  - Aucune des deux valeurs n'est prouvée fausse : dans les deux cas, l'écart est celui qu'on mesure entre les deux sources sur toutes les communes (plus bas, « Ce que valent les autres sources »). Mais c'est à toi de dire si un écart de cette taille compte.
- **Les 4 valeurs non tranchées sont 4 seuils d'âge** (Le Havre et Mende à 42 ans, Saint-Véran à 50 ans, Bordeaux à 38 ans) : la fiche de l'Insee ne donne que des tranches d'âge, pas d'âge moyen ; aucun n'est « autre côté ».
- **Les extrêmes que la carte met en tête** (commerces et services « Diversifiée », restaurants « 10 », soins « Bonne ») :
  - les 10 premières au prix de départ : **4 communes sur 10** avec au moins une valeur « autre côté » (11 valeurs) ;
  - loyer « Sans limite » (665 communes restent, aucune sous 1 000 habitants), les 10 moins peuplées : **8 communes sur 10** (12 valeurs) ;
  - sur ces 23 valeurs : **14 viennent d'OpenStreetMap ; 11 sont des trous d'OpenStreetMap établis** (l'Annuaire des entreprises trouve, ouverts dans la commune, les commerces que la carte bénévole n'a pas) **et 3 ne le sont pas** : restaurants de Farébersviller (9 ouverts dans l'annuaire, comme dans OpenStreetMap, sous « 10 »), services de Mably (le marchand de journaux a fermé le 30/06/2026 : 70 avec ce que l'annuaire retrouve, sous « Diversifiée »), services de Cargèse (la banque est introuvable : 70) ; **9 viennent des temps de l'IGN, toutes sur la pastille 75**, la note refaite étant plus basse de 1 à 25 points.
- **Petites communes (moins de 500 habitants), 3 cas par réglage, 18 cas** : 6 « autre côté » sur le réglage du lot, dont 4 sont des trous d'OpenStreetMap ; **restent 2 cas : Curel (boulangerie introuvable : douteux) et Partinello (un salon de coiffure y a fermé le 01/10/2025 d'après l'annuaire)**.
- **Le site ne voit pas les fermetures récentes** : il sert la base des équipements 2025 de l'Insee, l'annuaire est à jour. Trouvées en recomptant : la boucherie de Champniers (fermée le 30/06/2025), des restaurants de Farébersviller (22/05/2025, 01/09/2025, 27/01/2026), le marchand de journaux de Mably (30/06/2026), le coiffeur de Partinello (01/10/2025). Ces valeurs étaient sans doute justes à la date de la base ; elles ne le sont plus aujourd'hui.
- **« Soins ou culture à 100 dans un village »** (le risque de la spec) : **trouvé pour la culture** — 23 communes de moins de 500 habitants ont 100 (458 en tout) ; pour les soins, aucune (la plus haute : Krautwiller, 220 habitants, 99). Ce sont des villages collés à une ville (Comberjon et Coulevon à côté de Vesoul, Krautwiller à côté de Brumath) : les temps de l'IGN confirment les notes. Ce n'est pas faux selon la règle (la note mesure le temps de trajet, D6) ; à toi de voir si « Culture : 100 » dans un village sans aucun commerce te va.
- **Non confronté : 1 chose.** Soins : l'annuaire santé de l'Assurance maladie n'a pas pu être lu (sa page ne s'affiche qu'avec un navigateur), pour aucune commune ; remplacé par les temps de l'IGN et par le nombre de praticiens de la base des équipements de l'Insee. La Corse (Cargèse, Saint-Florent, Aléria, Partinello), que le premier tableau donnait pour non confrontée, l'est depuis le 2026-12-01 : l'Annuaire des entreprises répond 0 à tout quand on l'interroge par commune pour les codes 2A et 2B, mais il répond par code postal.
- **Aucun retrait n'est écrit** dans `scripts/data/vie-locale-retraits.csv`. Lignes proposées plus bas ; aucune ne touche une valeur d'AC-20.

## Comment juger (H227)

- **Faux** = du mauvais côté d'une pastille : l'autre source place la commune de l'autre côté d'un seuil — 30, 60 ou 75 pour les commerces, les services, la culture et les soins ; 1, 3 ou 10 restaurants ; moins de 38, 42 ou 50 ans.
- **2 des 7 communes connues fausses → retour à toi** avant de construire la page. Le reste du tableau se juge à la démo.
- Un chiffre que tu juges faux devient « pas de chiffre » par une ligne de `scripts/data/vie-locale-retraits.csv` (`code`, `reglage`, `preuve`, H228). Un retrait qui touche une valeur d'AC-20 est ta décision.

## Ce que valent les autres sources

| Réglage | Autre source | Ce qu'elle vaut |
|---|---|---|
| Commerces, restaurants, services | **OpenStreetMap** (carte en ligne remplie par des bénévoles), lue par son service de requêtes, commune par commune ; note refaite avec les mêmes points que le site | Il y manque des commerces, surtout les coiffeurs, les banques, les primeurs et la presse. Une note plus basse d'après elle dit où regarder, pas que le site a tort. Une note **plus haute** est un vrai signal. |
| Les mêmes, quand OpenStreetMap n'a pas une sorte que le site compte | **Annuaire des entreprises** (répertoire Sirene, à jour chaque jour) : nombre d'établissements de cette activité ouverts dans la commune, relu le 2026-12-01 (le premier tableau comptait les entreprises actives, même quand leur établissement de la commune avait fermé : chiffres trop hauts) | Confirme une présence, pas une absence (un entrepreneur qui refuse la diffusion n'y est pas). Pas indépendante du site : la base des équipements vient elle aussi de Sirene. Il est à jour, le site non : une boutique fermée depuis la base 2025 est encore comptée par le site. **En Corse, il ne répond pas par commune** (0 partout pour les codes 2A et 2B, même pour les 15 restaurants de Cargèse) : les quatre communes corses sont relues par code postal, en ne gardant que les établissements de la commune. |
| Culture, soins | **Itinéraire de la Géoplateforme IGN** : temps en voiture de la mairie à l'équipement le plus proche de chaque sorte ; note refaite avec ces temps (pour les soins, seule la moitié « temps » est refaite) | Autre calcul, autre point de départ : le site prend le temps que la moitié des habitants ne dépasse pas (Insee), l'IGN part de la mairie. **Sur 901 temps comparés, l'IGN est plus long 625 fois, de 17 % en médiane (+ 4 min au-delà de 10 min).** La note de culture refaite est plus basse dans 27 communes sur 51 (1 point en médiane, 25 au pire) ; celle de soins dans 32 sur 50 (2 points en médiane, 9 au pire). |
| Soins | **Base des équipements de l'Insee** : généralistes, dentistes, infirmiers, kinés installés dans la commune, pour 10 000 habitants | Autre fichier que celui du site (APL de la Drees). Ne dit rien dans un village (on se soigne dans le bourg voisin). |
| Soins | Annuaire santé de l'Assurance maladie | **Non confronté** : la page ne s'affiche qu'avec un navigateur (vide pour un programme). |
| Âge | **Fiche de la commune sur insee.fr** (« dossier complet », tableau des habitants par tranche d'âge) | Même recensement que le site : elle vérifie que l'âge est bien celui de cette commune, pas le recensement lui-même. Elle ne donne pas d'âge moyen : des bornes sûres et une estimation à 1 an près ; un seuil à moins de 1,5 an de l'âge du site reste « non tranché ». |

## Tes cases

- [ ] Mende, soins 77 (IGN : 74) : juste · [ ] fausse
- [ ] Saint-Véran, restaurants 9 (OpenStreetMap : 11 ; annuaire : 6 ; site du village : 4) : juste · [ ] fausse
- [ ] Auch · [ ] Le Havre · [ ] Les Sables-d'Olonne · [ ] Chamonix-Mont-Blanc · [ ] Bordeaux : justes (aucune valeur « autre côté ») · fausse : ___
- Communes connues fausses : ___ (2 ou plus → on ne construit pas la page sur ces notes)
- [ ] Villages à 100 en culture (collés à une ville) : garder · [ ] changer la règle (retour en /spec, D6)
- [ ] Un coiffeur sans salon (entreprise individuelle sans enseigne, comme à Prats-de-Sournia) donne 20 points de services : garder · [ ] changer la règle (retour en /spec, R65)
- [ ] Notes à moins de 5 points d'un seuil (Mende 77, Auch 75, Champniers 75, Joyeuse 75) : laisser tel quel · [ ] le dire dans la phrase des limites de la fiche
- [ ] Boutiques fermées depuis la base 2025 et encore comptées (boucherie de Champniers, restaurants de Farébersviller, presse de Mably, coiffeur de Partinello) : laisser tel quel · [ ] le dire dans la phrase des limites de la fiche
- Chiffres à retirer (« pas de chiffre ») : ___ (commune, réglage, preuve)

## 1. Les 7 communes connues

Dans chaque case : valeur du site / valeur d'après l'autre source.

| Commune | Commerces (OSM) | Restaurants (OSM) | Services (OSM) | Culture (IGN) | Soins (IGN) | Âge (fiche Insee, estimé) | Côté des pastilles |
|---|---|---|---|---|---|---|---|
| Auch (32013), 22 428 hab. | 100 / 85 | 42 / 34 | 100 / 100 | 95 / 95 | 75 / 75 | 45,3 / 45,1 | même côté partout |
| Le Havre (76351), 166 687 hab. | 100 / 100 | 255 / 207 | 100 / 100 | 100 / 100 | 78 / 78 | 40,8 / 40,8 | même côté ; âge : seuil 42 non tranché |
| Les Sables-d'Olonne (85194), 49 603 hab. | 100 / 100 | 129 / 122 | 100 / 100 | 83 / 81 | 83 / 83 | 53,3 / 53,1 | même côté partout |
| Mende (48095), 12 464 hab. | 100 / 100 | 22 / 20 | 100 / 90 | 95 / 95 | **77 / 74** | 42,2 / 42,2 | **soins : autre côté de 75** ; âge : seuil 42 non tranché |
| Chamonix-Mont-Blanc (74056), 8 705 hab. | 85 / 85 | 104 / 108 | 100 / 100 | 80 / 75 | 85 / 84 | 45,0 / 44,9 | même côté partout |
| Saint-Véran (05157), 160 hab. | 30 / 30 | **9 / 11** | 20 / 20 | 45 / 44 | 18 / 15 | 51,1 / 50,8 | **restaurants : autre côté de 10** ; âge : seuil 50 non tranché |
| Bordeaux (33063), 267 991 hab. | 100 / 100 | 953 / 840 | 100 / 100 | 99 / 99 | 96 / 96 | 37,8 / 37,9 | même côté ; âge : seuil 38 non tranché |

Ce qu'il y a derrière :

- **Mende, soins 77 / 74.** La moitié « praticiens » (28,9 points sur 50) ne change pas. La moitié « temps » passe de 48,2 à 45,4 : quatre sortes changent de palier avec les temps de l'IGN (laboratoire 4 → 9 min, dans Mende ; cardiologue 25 → 33 min, dermatologue 28 → 37 min et gastro-entérologue 28 → 38 min, tous à Marvejols). L'écart, 3 points, est celui qu'on trouve entre les deux calculs sur les 50 communes mesurées (2 points en médiane). Praticiens sur place d'après l'Insee : 8 généralistes (6,4 pour 10 000 habitants, France 9,0), 12 dentistes (9,6 ; France 6,0), 20 infirmiers, 23 kinés : cohérent avec les rangs de la Drees (généralistes 36 sur 100, kinés 92 sur 100).
- **Saint-Véran, restaurants 9 / 11.** OpenStreetMap nomme 10 restaurants et en a un sans nom ; l'Annuaire des entreprises compte 6 restaurants ouverts dans la commune (restauration traditionnelle ; aucun de plus en lisant les 172 entreprises actives de la commune) ; la page « Restaurants » du site du village, tenu par l'association « Les amis de Saint-Véran » et non par la mairie, en liste 4 (dont un refuge d'altitude). Trois sources sur quatre sont sous 10. La raison de l'écart avec OpenStreetMap n'est pas établie (un hôtel-restaurant est peut-être rangé comme hôtel par l'Insee : non vérifié).
- **Auch, soins 75** : exactement sur le seuil « Bonne », et l'IGN donne 75 aussi. Auch a plus de généralistes sur place que la moyenne (11,1 pour 10 000 ; France 9,0) alors que son rang à la Drees est bas (30 sur 100) : l'APL compte les habitants des communes voisines qui viennent s'y soigner et écarte les médecins de plus de 65 ans. Pas un écart de pastille ; à savoir si la note d'Auch te surprend.
- **Commerces d'Auch 100 / 85** : OpenStreetMap n'a ni primeur ni poissonnerie ; l'annuaire en compte au moins 4 et 1, ouverts. **Services de Mende 100 / 90** : pas de marchand de journaux dans OpenStreetMap, au moins 1 ouvert dans l'annuaire.
- **Saint-Véran, services 20** : le tabac du village n'est pas compté comme « presse » (l'Insee range un tabac-presse d'après son activité principale ; l'annuaire le classe « tabac »). Même côté des pastilles.
- **Âge** : les 7 âges tombent dans les bornes sûres de la fiche ; l'estimation est à 0,3 an au plus de l'âge du site.

Liens : fiche Insee d'une commune, `https://www.insee.fr/fr/statistiques/2011101?geo=COM-<code>` ([Auch](https://www.insee.fr/fr/statistiques/2011101?geo=COM-32013), [Le Havre](https://www.insee.fr/fr/statistiques/2011101?geo=COM-76351), [Les Sables-d'Olonne](https://www.insee.fr/fr/statistiques/2011101?geo=COM-85194), [Mende](https://www.insee.fr/fr/statistiques/2011101?geo=COM-48095), [Chamonix-Mont-Blanc](https://www.insee.fr/fr/statistiques/2011101?geo=COM-74056), [Saint-Véran](https://www.insee.fr/fr/statistiques/2011101?geo=COM-05157), [Bordeaux](https://www.insee.fr/fr/statistiques/2011101?geo=COM-33063)) ; [restaurants sur le site de Saint-Véran](https://www.saintveran.com/commerces-et-services/restaurants/) (lu le 2026-11-27 à 23:44) ; annuaire : `https://recherche-entreprises.api.gouv.fr/search?code_commune=05157&activite_principale=56.10A&etat_administratif=A` (relu le 2026-12-01 de 21:31 à 21:58 ; on y compte les établissements ouverts dans la commune, pas le total d'entreprises que la réponse annonce ; pour la Corse, `code_postal=` à la place de `code_commune=` ; relevé : [captures/T0d-corr-annuaire.txt](captures/T0d-corr-annuaire.txt)) ; OpenStreetMap : [openstreetmap.org](https://www.openstreetmap.org/), lu par `https://overpass-api.de/api/interpreter`, état de la carte entre 22:33 et 23:46 ; itinéraire IGN : `https://data.geopf.fr/navigation/itineraire`, 1 780 demandes de 22:32 à 22:40.

## 2a. Les 10 premières de la liste, au prix de départ (1 200 € pour 52 m²)

Avec commerces et services « Diversifiée » (75), restaurants « 10 » et soins « Bonne » (75) : 642 communes classées sur 34 674. L'ordre est celui de la page (`evaluer` et le tri de la liste de `src/domain/`, sur les vrais fichiers ; les communes sont d'abord écartées d'après les valeurs du fichier). Dans chaque case : site / autre source.

| # | Commune | Hab. | Loyer | Commerces (OSM) | Services (OSM) | Restaurants (OSM ; annuaire) | Soins (IGN) | Culture (IGN) | Ce qui surprend, et l'avis |
|---:|---|---:|---:|---|---|---|---|---|---|
| 1 | Mably (42127) | 7 233 | 434 € | **95 / 35** | **80 / 65** | **10 / 6** ; 12 | **77 / 71** | 91 / 79 | Banlieue de Roanne en tête de liste. Commerces : l'annuaire trouve, ouvertes, les 4 sortes absentes d'OpenStreetMap (épicerie 2, boucherie 2, primeur 2, autres 4) ; restaurants : 12 ouverts : **trous d'OpenStreetMap**. Services : la librairie est retrouvée (1), **pas le marchand de journaux, fermé le 30/06/2026** ; OpenStreetMap et l'annuaire réunis donnent 70, sous « Diversifiée » : **non établi**. Soins : les temps de l'IGN, depuis la mairie, sont deux fois plus longs que ceux de l'Insee (pharmacie 3 min / 8 min, cinéma 7 / 17) ; raison probable, non vérifiée : la mairie est loin des quartiers les plus habités. **Sur le fil**. |
| 2 | Espalion (12096) | 4 605 | 457 € | 90 / 90 | 95 / 100 | 11 / 13 | 81 / 80 | **76 / 71** | Culture **sur le fil** (salle de spectacle à 42 min / 53 min). Le reste concorde. |
| 3 | Revel (31451) | 9 762 | 466 € | 100 / 90 | 100 / 100 | 21 / 17 | 78 / 77 | 85 / 81 | Même côté partout. |
| 4 | Saint-Dié-des-Vosges (88413) | 19 251 | 475 € | 90 / 90 | 90 / 100 | 30 / 37 | 81 / 81 | 94 / 94 | Même côté partout. |
| 5 | Saint-Junien (87154) | 11 415 | 475 € | 90 / 90 | 100 / 100 | 15 / 22 | 78 / 76 | 84 / 79 | Même côté partout. |
| 6 | Champniers (16078) | 5 281 | 478 € | **85 / 50** | 100 / 100 | **11 / 9** ; 18 | **75 / 71** | **84 / 73** | Zone commerciale au nord d'Angoulême. Épicerie et restaurants : trous d'OpenStreetMap (annuaire : 1 et 18 ouverts ; OpenStreetMap et l'annuaire réunis donnent 80 en commerces, avec un primeur que le site n'a pas). **Boucherie fermée** : 1 sur le site, 0 dans OpenStreetMap, 0 ouverte dans l'annuaire, où la dernière boucherie de la commune a fermé le 30/06/2025 ; sans elle, commerces 70, sous « Diversifiée ». Soins (75, pile sur le seuil) et culture : **sur le fil**. |
| 7 | Foix (09122) | 9 934 | 478 € | 100 / 90 | 100 / 90 | 29 / 33 | 85 / 85 | 96 / 96 | Même côté partout. |
| 8 | Le Puy-en-Velay (43157) | 18 540 | 482 € | 100 / 90 | 100 / 100 | 65 / 86 | 91 / 91 | 100 / 100 | Même côté partout. |
| 9 | Verdun (55545) | 16 890 | 482 € | 100 / 90 | 100 / 100 | 34 / 28 | 82 / 82 | 70 / 70 | Même côté partout. |
| 10 | Farébersviller (57207) | 5 224 | 488 € | 85 / 80 | 85 / 90 | **10 / 9** ; 9 | 83 / 79 | **88 / 63** | Culture : **le plus gros écart du tableau, 25 points** (les six sortes sont dans les villes voisines, 3 à 15 min de plus par l'IGN, et chacune change de palier). Restaurants : **9 ouverts dans l'annuaire, comme dans OpenStreetMap**, sous « 10 » : ce n'est pas un trou d'OpenStreetMap ; des restaurants ont fermé depuis (22/05/2025, 01/09/2025, 27/01/2026). |

Avis d'ensemble : 6 communes sur 10 sans aucun écart ; ce sont des sous-préfectures et des petites villes, ce qu'on attend. Les deux banlieues à zone commerciale (Mably, Champniers) sont celles qui surprennent : leurs commerces existent, mais pas en centre-bourg.

## 2b. Loyer « Sans limite » : 665 communes restent, les 10 moins peuplées

La page n'a alors pas de classement (`evaluer` rend une liste vide). Par taille : aucune commune sous 1 000 habitants, 8 de 1 000 à 2 000, 61 de 2 000 à 5 000, 353 de 5 000 à 20 000, 243 au-delà.

| # | Commune | Hab. | Commerces (OSM) | Services (OSM) | Restaurants (OSM ; annuaire) | Soins (IGN) | Culture (IGN) | Ce qui surprend, et l'avis |
|---:|---|---:|---|---|---|---|---|---|
| 1 | Cargèse (2A065) | 1 150 | 80 / 85 | **85 / 40** | 15 / 15 | 83 / 79 | 63 / 63 | Services : 2 coiffeurs, une banque et une quincaillerie absents d'OpenStreetMap ; l'annuaire, relu par code postal, a 2 coiffeurs et 2 quincailleries ouverts, **pas de banque** (une agence y est notée fermée) ; OpenStreetMap et l'annuaire réunis donnent 70, sous « Diversifiée » : **non établi**. |
| 2 | Besse-et-Saint-Anastaise (63038) | 1 442 | 85 / 85 | 90 / 95 | 21 / 31 | 81 / 78 | 50 / 45 | Même côté partout (station de Super-Besse). |
| 3 | Saint-Jean-Pied-de-Port (64485) | 1 479 | 85 / 90 | 85 / 100 | 18 / 20 | 81 / 81 | 60 / 60 | Même côté partout. |
| 4 | Saint-Émilion (33394) | 1 608 | **80 / 55** | **75 / 45** | 27 / 25 | 84 / 82 | 95 / 83 | Annuaire : 4 épiceries, 2 coiffeurs, 1 fleuriste ou animalerie, ouverts : **trous d'OpenStreetMap** (services : 75 avec eux, pile sur le seuil). |
| 5 | Vieux-Boucau-les-Bains (40328) | 1 685 | 85 / 100 | 80 / 85 | 29 / 29 | 85 / 81 | **75 / 68** | Culture pile sur le seuil : **sur le fil**. |
| 6 | Saint-Florent (2B298) | 1 694 | 100 / 90 | 90 / 75 | 24 / 14 | 88 / 84 | **76 / 66** | Culture **sur le fil** (spectacle 24 min / 33 min, exposition 26 / 37). |
| 7 | Font-Romeu-Odeillo-Via (66124) | 1 762 | **80 / 65** | 80 / 90 | 22 / 19 | 78 / 75 | 66 / 66 | 4 boucheries sur le site, 0 dans OpenStreetMap, 4 ouvertes dans l'annuaire : **trou d'OpenStreetMap**. |
| 8 | Joyeuse (07110) | 1 811 | **85 / 65** | 95 / 80 | **11 / 9** ; 11 | **75 / 74** | 89 / 89 | Épicerie et restaurants : annuaire 2 et 11 ouverts : trous d'OpenStreetMap. Soins pile sur le seuil : **sur le fil**. |
| 9 | Aléria (2B009) | 2 267 | 100 / 90 | **85 / 50** | 12 / 10 | 81 / 75 | 55 / 55 | 6 coiffeurs sur le site, aucun dans OpenStreetMap ; l'annuaire, relu par code postal, a 6 coiffeurs et 2 marchands de journaux ouverts : **trou d'OpenStreetMap** (80 avec eux ; le fleuriste, lui, a fermé le 31/12/2025). |
| 10 | Remoulins (30212) | 2 278 | 80 / 75 | **85 / 70** | 14 / 16 | 77 / 77 | **79 / 66** | Presse et pressing : annuaire 1 et 0 ouvert (la dernière laverie a fermé le 31/12/2025) ; avec la presse, services 80 : **trou d'OpenStreetMap**. Culture **sur le fil** (cinéma 19 min / 27 min). |

Avis d'ensemble : dix bourgs touristiques (Corse, stations, Saint-Émilion, Pays basque, Landes) : beaucoup de commerces et de restaurants pour peu d'habitants à l'année, ce qu'on attend d'eux. Aucun village : la plus petite commune qui passe les quatre lignes a 1 150 habitants.

## 3. Communes de moins de 500 habitants : les 1 % de valeurs les plus hautes par réglage

18 246 communes de 1 à 499 habitants ; 1 % = 182 communes par réglage ; 3 cas confrontés par réglage, les moins peuplés du lot.

| Réglage | Le lot (182 communes) | Les 3 moins peuplées, site / autre source | Avis |
|---|---|---|---|
| Commerces | notes de 90 à 60 (280 communes à 60 ou plus) | **Curel** (04067, 65 hab.) 60 / OSM 0 · Hœdic (56085, 104 hab.) 60 / 60 · **Béhagnies** (62103, 114 hab.) 60 / 40 | Curel : l'épicerie existe (annuaire, enseigne « Heliotrope ») ; **la boulangerie est introuvable** (aucun objet dans OpenStreetMap, aucun établissement de boulangerie dans l'annuaire, ouvert ou fermé) : **douteux**. Béhagnies : l'épicerie absente d'OpenStreetMap est dans l'annuaire : trou. Hœdic : concorde, boutique par boutique. |
| Restaurants | de 26 à 3 (271 communes à 3 ou plus) | Le Mont-Saint-Michel (50353, 23 hab.) 9 / 4 · **Germ** (65199, 33 hab.) 10 / 5 · Gouaux-de-Larboust (31221, 40 hab.) 3 / 5 | Germ (station de Peyragudes) : annuaire 14 restaurants ouverts : trou d'OpenStreetMap. Les deux autres : même côté. |
| Services | de 75 à 40 (625 communes à 40 ou plus) | **Prats-de-Sournia** (66151, 76 hab.) 40 / 20 · **Le Puley** (71363, 79 hab.) 40 / 20 · **Partinello** (2A203, 94 hab.) 40 / 20 | Les trois ont 40 = un point poste (20) + un coiffeur (20), et aucun coiffeur dans OpenStreetMap. Annuaire : Prats-de-Sournia, **une personne en entreprise individuelle, sans enseigne**, depuis 2005 ; Le Puley, une enseigne, depuis 2020 ; Partinello (annuaire relu par code postal), aucun coiffeur ouvert, un salon ouvert en 2019 et **fermé le 01/10/2025** : le site le compte encore. |
| Culture | de 100 à 95 (206 communes à 95 ou plus) | Villerserine (39568, 33 hab.) 96 / IGN 93 · Armentieux (32008, 73 hab.) 96 / 95 · Arabaux (09013, 79 hab.) 96 / 81 | Même côté. Villages à 5 à 10 min de Poligny, de Marciac et de Foix : les temps de l'IGN concordent. |
| Soins | de 99 à 82 (191 communes à 82 ou plus) | Cardo-Torgia (2A064, 32 hab.) 83 / IGN 80 · Gibercourt (02345, 37 hab.) 82 / 77 · Saint-Rome (31514, 57 hab.) 85 / 85 | Même côté. Aucun praticien dans ces villages ; pharmacie à 2 à 7 min. **Cardo-Torgia surprend** : « Bonne » à 83 alors que les spécialistes sont à 25 à 35 min (Ajaccio et ses environs) ; la note tient aux praticiens des communes voisines (rangs de la Drees entre 90 et 100 sur 100 : la Corse a beaucoup d'infirmiers et de kinés libéraux). |
| Âge | de 28,3 à 35,4 ans (183 communes à 35,4 ans ou moins) | Baulny (55033, 19 hab.) 30,2 ans · Le Ménil-Vicomte (61272, 29 hab.) 30,2 ans · Gondrexon (54233, 31 hab.) 35,0 ans | Baulny et Le Ménil-Vicomte : la fiche de l'Insee tranche les trois seuils du même côté (8 enfants sur 19 habitants ; 15 moins de 25 ans sur 29). Gondrexon : seuils 38 et 42 **non tranchés** (bornes 32,7 à 46,5 ans). Dans une commune de 20 à 30 habitants, une famille change l'âge moyen de plusieurs années. |

Hors du réglage de leur lot, ces mêmes communes ont d'autres écarts (détail dans [captures/T0d-tableaux.txt](captures/T0d-tableaux.txt) et [captures/T0d-osm.txt](captures/T0d-osm.txt)) : Le Mont-Saint-Michel, commerces 30 / OSM 0 (épicerie introuvable, plus bas) et soins 34 / IGN 29 ; Gouaux-de-Larboust, soins 30 / IGN 21 (le plus gros écart de soins) ; Cardo-Torgia, culture 48 / IGN 24 ; Germ, commerces 35 / OSM 60 (une boulangerie de la station que le site n'a pas) ; Le Puley, restaurants 0 / OSM 1 (« La Clef des Champs », absent de l'annuaire) ; Partinello, commerces 0 / OSM 30 et restaurants 1 / OSM 3 ; Hœdic, restaurants 3 / OSM 2 (annuaire : 3).

## 4. Le risque de la spec : « soins ou culture à 100 dans un village »

| | À 100 | dont moins de 500 hab. | Moins de 500 hab. à 75 ou plus | à 90 ou plus | Plus haute valeur sous 500 hab. |
|---|---:|---:|---:|---:|---:|
| Culture | 458 communes | **23** | 5 138 sur 18 246 | 514 | 100 |
| Soins | 10 communes | 0 | 587 sur 18 246 | 34 | 99 |
| Commerces | 534 | 0 | 67 | 1 | 90 (Monpazier, 441 hab.) |
| Services | 643 | 0 | 1 | 0 | 75 (Le Montet, 472 hab.) |

Six villages confrontés (les plus hauts en culture et en soins) :

| Commune | Hab. | Culture site / IGN | Soins site / IGN | Dans la commune | Pourquoi |
|---|---:|---|---|---|---|
| Comberjon (70166) | 141 | 100 / 89 | 86 / 83 | aucun commerce, service ni restaurant | à 6 à 8 min de tout, à Vesoul |
| Coulevon (70179) | 176 | 100 / 96 | 83 / 83 | rien | à 3 à 6 min de Vesoul |
| La Boissière (14082) | 187 | 100 / 83 | 64 / 63 | une boulangerie, deux coiffeurs | à 8 à 10 min de Lisieux |
| Krautwiller (67249) | 220 | 90 / 90 | **99** / 98 | un coiffeur | à 3 à 5 min de Brumath ; rangs de la Drees de 96 à 100 |
| Rottelsheim (67417) | 301 | 90 / 89 | 98 / 94 | une boulangerie, un restaurant | à 6 à 7 min de Brumath |
| Escobecques (59208) | 302 | 100 / 89 | 97 / 92 | une médiathèque | banlieue de Lille, tout à 10 min |

Les douze notes sont du même côté des pastilles avec les temps de l'IGN. Le risque existe donc bien, et il n'est pas une erreur de données : **la culture et les soins mesurent ce qu'on atteint en voiture, pas ce qu'il y a dans le village**. La culture filtre peu (déjà noté en tâche 0c : 83 % des communes à 60 ou plus). À juger à la démo : garder, ou resserrer la règle (D6, retour en /spec).

## 5. Cas douteux et lignes de retrait proposées

**Aucune ligne n'est écrite dans `scripts/data/vie-locale-retraits.csv`.** Aucune de ces lignes ne touche une valeur d'AC-20. Aucun cas n'est prouvé faux à la date de la base (2025) ; deux des valeurs ci-dessous sont dépassées par une fermeture depuis (Champniers, Partinello). Chaque ligne est à écrire seulement si tu le décides.

| Commune | Valeur | Ce qu'on a trouvé | Si on retire, la ligne |
|---|---|---|---|
| Curel (04067), 65 hab. | commerces 60 (boulangerie 30 + épicerie 30) | Boulangerie introuvable : OpenStreetMap n'a aucun commerce dans la commune ; l'annuaire n'a aucun établissement de boulangerie (activités 10.71C, 10.71D, 47.24Z), ouvert ou fermé (relu le 2026-12-01 : aucun non plus parmi les 36 entreprises actives de la commune). L'épicerie existe. Sans la boulangerie : 30, de l'autre côté de 60. | `04067,commerces,"boulangerie introuvable dans OpenStreetMap et dans l'Annuaire des entreprises, même fermée (2026-11-27)"` |
| Le Mont-Saint-Michel (50353), 23 hab. | commerces 30 (une épicerie) | Épicerie introuvable : aucune dans OpenStreetMap, aucun établissement d'épicerie ou de supérette dans l'annuaire (47.11B, 47.11C), ouvert ou fermé (relu le 2026-12-01 : aucun non plus parmi les 116 entreprises actives de la commune). Sans elle : 0, de l'autre côté de 30. | `50353,commerces,"épicerie introuvable dans OpenStreetMap et dans l'Annuaire des entreprises, même fermée (2026-11-27)"` |
| Champniers (16078), 5 281 hab., 6e de la liste | commerces 85 | Boucherie (15 points) absente d'OpenStreetMap ; dans l'annuaire, aucune boucherie ouverte parmi les 1 814 entreprises actives de la commune, et la dernière qu'on y trouve **a fermé le 30/06/2025** (une autre avait fermé le 31/07/2023, avant la base 2025 ; relecture du 2026-12-01). La valeur était sans doute juste à la date de la base ; elle ne l'est plus : sans la boucherie, 70, sous « Diversifiée ». C'est la question de règle des fermetures, plus bas. | `16078,commerces,"boucherie fermée le 30/06/2025 d'après l'Annuaire des entreprises, absente d'OpenStreetMap (2026-12-01)"` |
| Partinello (2A203), 94 hab. | services 40 (poste 20 + coiffeur 20) | Coiffeur absent d'OpenStreetMap ; dans l'annuaire, relu par code postal, aucun coiffeur ouvert, et un salon ouvert en 2019 **a fermé le 01/10/2025**. Sans lui : 20, de l'autre côté de 30. Même cas que Champniers (fermeture depuis la base) : pas de ligne proposée, voir la question de règle plus bas. | — |
| Cargèse (2A065), 1 150 hab., 1re des moins peuplées | services 85 | Banque (15 points) absente d'OpenStreetMap et sans agence ouverte dans l'annuaire, relu par code postal (une agence y est notée fermée) ; les coiffeurs et les quincailleries, eux, sont retrouvés. Sans la banque : 70, sous « Diversifiée ». L'annuaire ne prouve pas une absence : **non établi**, pas de ligne proposée. | — |
| Mende (48095) | soins 77 | IGN 74 : écart de calcul, aucun équipement en cause. Pas de retrait proposé. | — |
| Saint-Véran (05157) | restaurants 9 | OpenStreetMap 11, annuaire 6, site du village 4. Valeur d'AC-20 : ta décision ; pas de retrait proposé. | — |

Trois questions de règle, qui ne se règlent pas par un retrait :

- **Les fermetures depuis la base.** Le site sert la base des équipements 2025 de l'Insee ; l'annuaire, lui, est à jour. Quatre valeurs des listes sont dépassées par une fermeture : la boucherie de Champniers (30/06/2025 ; commerces 85, 70 sans elle), le marchand de journaux de Mably (30/06/2026 ; services 80, 70 sans lui), les restaurants de Farébersviller (10 sur le site, 9 ouverts aujourd'hui), le coiffeur de Partinello (01/10/2025 ; services 40, 20 sans lui). Un retrait enlève tout le chiffre de la commune pour ce réglage, pas seulement la boutique fermée.
- **Le coiffeur à domicile.** La sorte « Coiffure » de la base des équipements « comprend les salons de coiffure et l'activité de coiffure à domicile » : une personne en entreprise individuelle compte comme un salon. 2 917 villages de moins de 500 habitants ont un « coiffeur » ; 657 atteignent « Limitée » (30) en services grâce à ses 20 points ; 10 atteignent 60, 1 atteint 75.
- **Les notes près d'un seuil.** Les 9 écarts de culture et de soins des listes extrêmes sont tous sur la pastille 75, avec une note du site entre 75 et 88. Une note à moins de 5 points d'un seuil ne dit pas de quel côté la commune est vraiment.

## Ce que ce tableau ne couvre pas

- « Commerce d'un hameau compté dans une commune étendue » (l'autre moitié du risque) : pas mesuré en propre. Les Sables-d'Olonne (commune nouvelle) et Chamonix (avec Argentière) sont du même côté partout, sans que ce soit une preuve.
- Les soins ne sont confrontés à aucun annuaire de praticiens (annuaire santé illisible par un programme) : la moitié « praticiens » de la note (APL de la Drees) n'est recoupée que par un comptage sur place, qui ne mesure pas la même chose.
- L'âge est recoupé avec une autre table du même recensement : une erreur du recensement lui-même ne se verrait pas.
- OpenStreetMap et l'annuaire ne prouvent jamais une absence. Les trois cas « introuvables » (boulangerie de Curel, épicerie du Mont-Saint-Michel, banque de Cargèse) restent à vérifier par quelqu'un qui connaît l'endroit ou par un appel à la mairie.
- **Les fermetures récentes.** Le site sert la base permanente des équipements 2025 de l'Insee : elle ne voit pas ce qui a fermé depuis. Exemples trouvés en relisant l'annuaire le 2026-12-01 : la boucherie de Champniers (16078), fermée le 30/06/2025 ; à Farébersviller (57207), des restaurants fermés les 22/05/2025, 01/09/2025 et 27/01/2026 ; le marchand de journaux de Mably (42127), le 30/06/2026 ; le coiffeur de Partinello (2A203), le 01/10/2025 ; la dernière laverie de Remoulins (30212) et le fleuriste d'Aléria (2B009), le 31/12/2025. Le tableau ne dit pas combien de communes sont dans ce cas, ni combien d'ouvertures la base ne voit pas.
- Les chiffres « annuaire » comptent les établissements que le répertoire dit ouverts le 2026-12-01, dans la commune et de l'activité cherchée. Pour Auch et Mende, ils sont comptés parmi les seules entreprises de cette activité : un minimum. Pour les communes où le chiffre décide d'un verdict, ils sont comptés parmi toutes les entreprises actives de la commune. Un établissement « ouvert » au répertoire peut ne plus recevoir de clients.
- Le contour des communes qui sert à trier les objets d'OpenStreetMap est simplifié à 100 m : un commerce à la limite peut être compté du mauvais côté.
- 48 trajets de l'IGN sur 1 780 ont échoué : pour chaque sorte, l'IGN est interrogé vers 3 positions au plus, et le plus rapide de ceux qui ont répondu est gardé.
- Krautwiller : OpenStreetMap n'avait pas répondu au premier constructeur (serveur saturé) ; redemandé à 23:46, réponse : aucun commerce, comme le site (seul le coiffeur du site n'y est pas ; même côté).
- Les écarts des communes ajoutées pour le risque (les 6 villages à 100) et les valeurs hors du réglage de leur lot ne sont pas comptés dans « En bref » ; ils sont dans le détail.

## Fichiers

| Mesure | Script | Sortie |
|---|---|---|
| Les listes (7 connues, 10 premières, 10 moins peuplées, 1 % des petites communes, villages à 100), par le code de la page | [T0d-listes.mjs](captures/T0d-listes.mjs) | [T0d-listes.txt](captures/T0d-listes.txt), [.json](captures/T0d-listes.json) |
| Détail par sorte de 51 communes (recalcul égal au fichier servi, 0 écart sur 34 746 communes) | [T0d-detail.py](captures/T0d-detail.py) | [T0d-detail.txt](captures/T0d-detail.txt), [.json](captures/T0d-detail.json) |
| Culture et soins refaits avec l'itinéraire IGN | [T0d-ign.py](captures/T0d-ign.py) | [T0d-ign.txt](captures/T0d-ign.txt), [.json](captures/T0d-ign.json) |
| Écart d'ensemble entre les temps du site et ceux de l'IGN | [T0d-ecart-ign.py](captures/T0d-ecart-ign.py) | [T0d-ecart-ign.txt](captures/T0d-ecart-ign.txt) |
| Commerces, services, restaurants dans OpenStreetMap | [T0d-osm.py](captures/T0d-osm.py) | [T0d-osm.txt](captures/T0d-osm.txt) (premier passage, 50 communes), [T0d-osm-reprise.txt](captures/T0d-osm-reprise.txt) (51 communes, avec Krautwiller), [.json](captures/T0d-osm.json) |
| Annuaire des entreprises, relevé du 2026-11-27 (nombre d'entreprises : trop haut, remplacé) | [T0d-entreprises.py](captures/T0d-entreprises.py) | [T0d-entreprises.txt](captures/T0d-entreprises.txt), [T0d-entreprises-osm.txt](captures/T0d-entreprises-osm.txt), [T0d-entreprises-controle.txt](captures/T0d-entreprises-controle.txt), [.json](captures/T0d-entreprises.json) |
| Annuaire des entreprises, recompte du 2026-12-01 (établissements ouverts dans la commune ; Corse par code postal) | scripts jetables, copiés dans [T0d-corr-scripts.txt](captures/T0d-corr-scripts.txt) | [T0d-corr-annuaire.txt](captures/T0d-corr-annuaire.txt) |
| Recompte des pastilles des 7 communes connues (36, 4, 2) | le même fichier de scripts | [T0d-corr-pastilles.txt](captures/T0d-corr-pastilles.txt) |
| Âge d'après la fiche Insee | [T0d-insee-age.py](captures/T0d-insee-age.py) | [T0d-insee-age.txt](captures/T0d-insee-age.txt) |
| Praticiens sur place (base des équipements) | [T0d-professions.py](captures/T0d-professions.py) | [T0d-professions.txt](captures/T0d-professions.txt) |
| Le coiffeur dans les villages | [T0d-coiffeurs.py](captures/T0d-coiffeurs.py) | [T0d-coiffeurs.txt](captures/T0d-coiffeurs.txt) |
| Assemblage des tableaux de détail | [T0d-tableaux.py](captures/T0d-tableaux.py) | [T0d-tableaux.txt](captures/T0d-tableaux.txt) |

Données : © OpenStreetMap contributors (ODbL) ; itinéraires © IGN – Géoplateforme ; Annuaire des entreprises (Licence Ouverte) ; Insee (Licence Ouverte). Rien de ces relevés n'est servi par le site.
