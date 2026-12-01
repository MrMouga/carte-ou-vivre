# Tâche 0d — corrections du tableau de crédibilité
Statut : faite · Début 21:26 · Fin 22:08 (2026-12-01) · Commit : celui de ce rapport (`docs(vie-locale): tâche 0d — tableau de crédibilité corrigé d'après la vérification`)

**Aucune correction ne change le côté d'une pastille pour les 7 communes connues.** Le compte « 2 de l'autre côté » (Mende, soins 77 contre 74 ; Saint-Véran, 9 restaurants contre 11), qui a servi à la décision de Vincent du 2026-11-28 (« continuer tel quel »), tient.

**À savoir avant de relire** : je suis allé un cran plus loin que la liste du vérificateur sur un point. En recomptant, j'ai vu que l'Annuaire des entreprises n'est pas muet pour la Corse : il ne répond pas quand on l'interroge par commune (codes 2A et 2B), mais il répond par code postal. J'ai donc recompté aussi les quatre communes corses, ce qui change « 2 non tranchées (Corse) » en « 1 trou établi, 1 non établi ». Sans la Corse, mon recompte donne exactement le chiffre du vérificateur : 10 établis, 2 non établis.

## Ce que l'utilisateur peut faire maintenant
Rien de nouveau sur le site (tâche de mesure). Vincent a un tableau corrigé à juger à la démo : [credibilite-vie-locale.md](../credibilite-vie-locale.md), avec en tête la ligne « Corrigé le 2026-12-01 ».

## Ce que la correction change pour le jugement de Vincent
1. Rien pour les 7 communes connues : toujours 2 de l'autre côté, sur les mêmes chiffres.
2. Dans les listes extrêmes, 3 écarts ne s'expliquent plus par un oubli d'OpenStreetMap : deux boutiques ont fermé depuis la base 2025 (restaurants de Farébersviller, presse de Mably) et une banque est introuvable (Cargèse).
3. Un fait nouveau à juger : le site compte encore des boutiques fermées depuis 2025 (une case à cocher ajoutée dans « Tes cases »).

## Critères
| AC | Test (fichier · nom) | Résultat |
|---|---|---|
| aucun (tâche de mesure, « Tests : aucun critère » dans le plan) | — | — |

## Les corrections, une par une

Source de tous les chiffres « annuaire » : API publique `https://recherche-entreprises.api.gouv.fr/search` (lectures GET, sans clé), lue le **2026-12-01 de 21:31 à 21:58**. Le chiffre est le nombre d'établissements situés dans la commune (code INSEE de l'établissement), ouverts, et dont l'activité propre est celle de la sorte. Trois lectures, toutes dans [captures/T0d-corr-annuaire.txt](../captures/T0d-corr-annuaire.txt) :
- **A** : parmi les entreprises actives de l'activité (la requête du premier tableau, mais en comptant les établissements) ;
- **B** : parmi **toutes** les entreprises actives de la commune, sans filtre d'activité (15 communes où le chiffre décide d'un verdict ; attrape la boutique tenue par une entreprise d'une autre activité) ;
- **C** : fermées comprises (8 cas) ;
- Corse : les mêmes lectures, par code postal (`code_postal=` au lieu de `code_commune=`), en ne gardant que les établissements de la commune.

### 1. Chiffres de l'Annuaire des entreprises

| Commune | Sorte | Avant | Après | Lecture | Où dans le tableau |
|---|---|---:|---:|---|---|
| Saint-Véran (05157) | restaurants | 8 | **6** | B (172 entreprises actives lues) ; égal au vérificateur | En bref, Tes cases, § 1, § 5 |
| Auch (32013) | primeur | 6 | **au moins 4** | A seulement | § 1 |
| Auch (32013) | poissonnerie | 2 | **au moins 1** | A seulement | § 1 |
| Mende (48095) | presse | 2 | **au moins 1** | A seulement | § 1 |
| Mably (42127) | restaurants | 17 | **12** | B ; égal au vérificateur | § 2a |
| Mably | épicerie | 4 | **2** | B | § 2a |
| Mably | boucherie | 2 | 2 (inchangé) | B | § 2a |
| Mably | primeur | 2 | 2 (inchangé : 1 en lecture A, 1 de plus en lecture B) | B | § 2a |
| Mably | autres alimentaires | 4 | 4 (inchangé) | B | § 2a |
| Mably | presse | « trouvée » (1) | **0** : fermée le 30/06/2026 | B et C ; 0 comme le vérificateur | En bref, § 2a, § 5 |
| Mably | librairie | « trouvée » (3) | **1** | B | § 2a |
| Champniers (16078) | épicerie | 3 | **1** | B | § 2a |
| Champniers | restaurants | 22 | **18** | B (vérificateur : 17, voir plus bas) | § 2a |
| Champniers | boucherie | 0 active, fermées non cherchées | 0 ouverte ; **une fermée le 30/06/2025** | B et C ; égal au vérificateur | § 2a, § 5 |
| Farébersviller (57207) | restaurants | 11 | **9** | B ; égal au vérificateur | En bref, § 2a |
| Saint-Émilion (33394) | épicerie | 4 | 4 (inchangé : 3 en lecture A, 1 de plus en lecture B) | B | § 2b |
| Saint-Émilion | coiffeur | 4 | **2** | B | § 2b |
| Saint-Émilion | fleuriste | 3 | **1** (une animalerie, même activité) | B | § 2b |
| Font-Romeu-Odeillo-Via (66124) | boucherie | 4 | 4 (inchangé : 3 en lecture A, 1 de plus en lecture B) | B | § 2b |
| Joyeuse (07110) | épicerie | 2 | 2 (inchangé : 1 en lecture A, 1 de plus en lecture B) | B | § 2b |
| Joyeuse | restaurants | 14 | **11** | B ; égal au vérificateur | § 2b |
| Remoulins (30212) | presse | 2 | **1** | B | § 2b |
| Remoulins | pressing | 1 | **0** : dernière laverie fermée le 31/12/2025 | B et C ; 0 comme le vérificateur | § 2b |
| Germ (65199) | restaurants | 15 | **14** | B (vérificateur : 12, voir plus bas) | § 3 |
| Hœdic (56085) | restaurants | 3 | 3 (inchangé) | B | § 3 |
| Béhagnies (62103) | épicerie | présente | 1 (inchangé) | B | § 3 |
| Curel (04067) | épicerie ; boulangerie | 1 ; 0, même fermée | 1 ; 0, ouverte ou fermée (inchangé) | B et C | § 3, § 5 |
| Le Mont-Saint-Michel (50353) | épicerie | 0, même fermée | 0, ouverte ou fermée (inchangé) | B et C | § 5 |
| Prats-de-Sournia (66151), Le Puley (71363) | coiffeur | 1 et 1 | 1 et 1 (inchangé ; personne sans enseigne depuis 2005 ; enseigne depuis 2020) | B | § 3 |
| Le Puley | restaurants | absent | 0 (inchangé) | B | § 3 |
| Cargèse (2A065) | coiffeur ; quincaillerie ; banque | 0 ; 0 ; 0 (« annuaire muet ») | **2 ; 2 ; 0** (une agence notée fermée) | Corse, B | En bref, § 2b, § 5 |
| Aléria (2B009) | coiffeur ; presse ; fleuriste | 0 ; 0 ; 0 (« annuaire muet ») | **6 ; 2 ; 0** (fleuriste fermé le 31/12/2025) | Corse, B | § 2b |
| Partinello (2A203) | coiffeur | 0 (« annuaire muet ») | **0 ouvert ; un salon fermé le 01/10/2025** | Corse, B et C | En bref, § 3, § 5 |

Aucun chiffre du tableau n'est resté « non recompté ».

### 2. Le compte des 7 communes connues
- Avant : « 40 même côté, 2 autre côté ». Après : **36 même côté, 4 non tranchées, 2 autre côté**. Recompté par un script sur les 42 cases du tableau, avec la règle écrite dans le tableau (un seuil d'âge à moins de 1,5 an reste non tranché) : [captures/T0d-corr-pastilles.txt](../captures/T0d-corr-pastilles.txt). Les 4 non tranchées : âge du Havre (seuil 42), de Mende (42), de Saint-Véran (50), de Bordeaux (38).
- Phrases corrigées : la première ligne de « En bref » et la ligne des seuils d'âge. « Tes cases » et la section 1 ne citaient pas « 40 ».

### 3. Les « 12 trous d'OpenStreetMap »
Avant : sur 14 valeurs venues d'OpenStreetMap, 12 trous et 2 non tranchées (Corse). Après : **11 trous établis, 3 non établis**. Règle appliquée : le trou est établi quand la note d'OpenStreetMap, plus les points des sortes que l'annuaire trouve ouvertes, revient du côté du site pour « Diversifiée » (75), ou quand l'annuaire compte au moins 10 restaurants ouverts.

| # | Valeur (site / OpenStreetMap) | OpenStreetMap + annuaire | Verdict |
|---:|---|---|---|
| 1 | Mably, commerces 95 / 35 | 35 + épicerie 30 + boucherie 15 + primeur 10 + autres 5 = 95 | établi |
| 2 | Mably, restaurants 10 / 6 | 12 | établi |
| 3 | Mably, services 80 / 65 | 65 + librairie 5 = 70 (presse fermée) | **non établi** |
| 4 | Champniers, commerces 85 / 50 | 50 + épicerie 30 = 80 (avec un primeur que le site n'a pas ; boucherie fermée) | établi |
| 5 | Champniers, restaurants 11 / 9 | 18 | établi |
| 6 | Farébersviller, restaurants 10 / 9 | 9 | **non établi** |
| 7 | Cargèse, services 85 / 40 | 40 + coiffeur 20 + quincaillerie 10 = 70 (banque introuvable) | **non établi** (avant : non tranché) |
| 8 | Saint-Émilion, commerces 80 / 55 | 55 + épicerie 30 = 85 | établi |
| 9 | Saint-Émilion, services 75 / 45 | 45 + coiffeur 20 + fleuriste 10 = 75 | établi, pile sur le seuil |
| 10 | Font-Romeu, commerces 80 / 65 | 65 + boucherie 15 = 80 | établi |
| 11 | Joyeuse, commerces 85 / 65 | 65 + épicerie 30 = 95 | établi |
| 12 | Joyeuse, restaurants 11 / 9 | 11 | établi |
| 13 | Aléria, services 85 / 50 | 50 + coiffeur 20 + presse 10 = 80 | établi (avant : non tranché) |
| 14 | Remoulins, services 85 / 70 | 70 + presse 10 = 80 | établi |

Petites communes : les 4 trous tiennent (Béhagnies 40 + 30 = 70 ; Germ 14 restaurants ; Prats-de-Sournia et Le Puley 20 + 20 = 40). « 2 cas douteux (Curel, Partinello) » devient « 2 cas : Curel, douteux ; Partinello, salon fermé le 01/10/2025 ».

### 4. Le fait nouveau : les fermetures récentes
Ajouté à trois endroits : une ligne de « En bref », une puce de « Ce que ce tableau ne couvre pas » (avec les codes INSEE), une phrase dans la ligne « Annuaire » de « Ce que valent les autres sources ». Exemples, tous lus dans l'annuaire le 2026-12-01 : boucherie de Champniers (30/06/2025) ; restaurants de Farébersviller (22/05/2025, 01/09/2025, 27/01/2026) ; presse de Mably (30/06/2026) ; coiffeur de Partinello (01/10/2025) ; laverie de Remoulins et fleuriste d'Aléria (31/12/2025).

### 5. Les autres erreurs listées par le vérificateur
- « site du village » de Saint-Véran : précisé « tenu par l'association « Les amis de Saint-Véran », pas par la mairie » (En bref, § 1).
- Champniers, « boucherie douteuse, fermées non cherchées » : devient « boucherie fermée le 30/06/2025 » (§ 2a, § 5) ; la ligne de retrait proposée change de preuve (`"boucherie fermée le 30/06/2025 d'après l'Annuaire des entreprises, absente d'OpenStreetMap (2026-12-01)"`). Elle reste une proposition : rien n'est écrit dans `scripts/data/vie-locale-retraits.csv`.
- Ligne « Annuaire » de « Ce que valent les autres sources » : « nombre d'entreprises actives » devient « nombre d'établissements ouverts dans la commune ».
- Lien mort : aucun (le vérificateur n'en liste pas ; l'adresse de l'annuaire répond, 200).
- Section « Fichiers » : l'ancien relevé de l'annuaire est marqué « trop haut, remplacé » ; deux lignes ajoutées pour les nouveaux relevés.
- Renvoi en tête : le détail `captures/T0d-tableaux.txt` et les relevés du 2026-11-27 gardent les anciens chiffres (je n'ai pas le droit de les modifier).

## Là où mon recompte s'écarte du vérificateur
- **Champniers, restaurants : 18, pas 17.** Le vérificateur a lu les seules entreprises de restauration (lecture A : 17, comme lui). En lisant les 1 814 entreprises actives de la commune, on trouve une pizzeria de plus, tenue par une entreprise rangée dans une autre activité. Même côté de « 10 ».
- **Germ, restaurants : 14, pas 12.** Même raison : deux restaurants de la station sont tenus par une entreprise de restauration rapide. Même côté.
- **Mably, presse : fermée le 30/06/2026, pas le 31/01/2019.** La boutique fermée en 2019 que cite le vérificateur est une autre (une société de fournitures de bureau, ouverte de 2014 à 2019). Celle que la base 2025 a comptée a ouvert le 01/09/2021 et fermé le 30/06/2026 ; son entreprise étant fermée, la requête « entreprises actives » ne la montrait pas. Le verdict du vérificateur (0 ouverte, 70 sous 75) est le même.
- **Farébersviller : trois restaurants fermés depuis 2025**, pas un seul « 10e » : 22/05/2025, 01/09/2025 (celui du vérificateur), 27/01/2026. Même verdict (9 ouverts).
- Les six autres chiffres que donne le vérificateur sont retrouvés à l'identique (Saint-Véran 6, Farébersviller 9, Mably presse 0, Mably restaurants 12, Joyeuse 11, Remoulins pressing 0).

## Ce qui n'a pas pu être recompté, et ce que la preuve ne couvre pas
- Auch et Mende : lecture A seulement (trop d'entreprises pour lire toute la commune sans raison : ces chiffres ne décident d'aucune pastille). Le tableau dit « au moins ».
- OpenStreetMap n'a pas été rouvert (ni par le vérificateur, ni par moi : aucun chiffre d'OpenStreetMap n'était en cause).
- Un établissement « ouvert » dans l'annuaire peut ne plus recevoir de clients ; un établissement absent peut exister (entrepreneur non diffusé). La banque de Cargèse est « introuvable », pas « absente ».
- La date de référence exacte de la base 2025 n'est pas vérifiée ici : j'écris « à la date de la base (2025) », sans jour.
- Les relevés du 2026-12-01 ne sont pas rejouables à l'identique : l'annuaire change chaque jour.

## Preuves
- `/Users/mouga/git-repository/carte-ou-vivre/docs/plans/2026-11-27-vie-locale/credibilite-vie-locale.md` — le tableau corrigé, relu ligne par ligne après écriture (2026-12-01 22:04)
- `/Users/mouga/git-repository/carte-ou-vivre/docs/plans/2026-11-27-vie-locale/captures/T0d-corr-annuaire.txt` — le recompte : lectures A, B, C (21:31 à 21:52, 482 requêtes), sonde Corse (21:53, 4 requêtes), Corse par code postal (21:55 à 21:58, 172 requêtes) ; chaque établissement avec son activité, son état et sa date ; aucun nom de personne
- `/Users/mouga/git-repository/carte-ou-vivre/docs/plans/2026-11-27-vie-locale/captures/T0d-corr-pastilles.txt` — 36, 4, 2 sur 42 ; les 42 valeurs « site » du tableau égales au fichier servi (22:02)
- `/Users/mouga/git-repository/carte-ou-vivre/docs/plans/2026-11-27-vie-locale/captures/T0d-corr-scripts.txt` — les quatre scripts jetables, mis bout à bout (ils ont tourné depuis le scratchpad de la session, avec `python3 -I`)
- `git diff --quiet HEAD -- public/data scripts/data src tests docs/specs` et plan.md, progress.md, T0d.md, T0d-verification.md : code 0 (22:04)

## Suite de tests
Non lancée : aucun code, aucun test, aucune donnée servie ne change (consigne du brief).

## Décisions prises à la place de Vincent
- Décision : recompter aussi la Corse, par code postal — le brief demande de reprendre chaque chiffre attribué à l'annuaire, et « 0, annuaire muet » en était un, faux — coût si c'est faux : trois lignes du tableau à remettre en « non tranché » (Cargèse, Aléria, Partinello).
- Décision : prendre le chiffre de la lecture B (toute la commune) quand il existe, même s'il dépasse celui du vérificateur (Champniers 18, Germ 14) — c'est la définition du brief, « établissements ouverts dans la commune » — coût : nul sur les verdicts, deux chiffres à changer.
- Décision : compter Champniers, commerces, comme un trou établi, comme le vérificateur — OpenStreetMap et l'annuaire réunis donnent 80, grâce à un primeur que le site n'a pas ; avec les seules sortes du site, ce serait 70 — coût : « 11 établis, 3 non » deviendrait « 10 et 4 ». Dit dans la ligne de Champniers.
- Décision (décidé par Claude) : une case de plus dans « Tes cases » (« Boutiques fermées depuis la base 2025 : laisser tel quel, ou le dire dans la phrase des limites de la fiche ») et une troisième « question de règle » en section 5 — sans case, le fait nouveau ne se juge pas à la démo — coût : deux lignes à retirer.
- Décision (décidé par Claude) : une ligne « Cargèse » dans les cas de la section 5, sans ligne de retrait proposée ; et pas de ligne de retrait pour Partinello (même cas que Champniers, qui garde la sienne parce qu'elle existait déjà) — coût : nul tant que Vincent n'a pas jugé.
- Décision (décidé par Claude) : la phrase « Retour à toi avant de construire la page (question en bas) » devient « (ta réponse du 2026-11-28 : continuer tel quel) » — il n'y a pas de question en bas du tableau, et la réponse est connue — coût : une parenthèse.
- Le tableau n'a aucune espace insécable (0 dans le fichier d'origine) : j'ai gardé son style, espaces ordinaires.

## Valeurs « site » : rien de faux vu
Les 42 valeurs « site » des 7 communes sont égales au fichier servi. Vu en passant dans l'annuaire, **non porté au tableau** (le tableau ne confrontait pas ces valeurs à l'annuaire) : Le Mont-Saint-Michel, 10 restaurants ouverts contre 9 sur le site (de l'autre côté de « 10 » ; OpenStreetMap en a 4) ; Partinello, 5 contre 1 sur le site (OpenStreetMap 3) ; Cargèse 20 contre 15, Aléria 17 contre 12 : même côté.

## Fichiers touchés hors de la liste de la tâche
Aucun. Trois preuves ajoutées, toutes nommées `captures/T0d-corr-*.txt` comme le brief le permet.

**Restent faux ailleurs, hors de mes fichiers** (à corriger par qui en a le droit) :
- `docs/plans/2026-11-27-vie-locale/progress.md`, ligne 16 : « 8 dans l'Annuaire des entreprises » (c'est 6).
- `docs/plans/2026-11-27-vie-locale/mesure-tache-0.md`, ligne 396, et `docs/solutions/2026-11-27-credibilite-par-pastille-mesurer-l-ecart-entre-les-deux-sources.md`, ligne 6 : « l'annuaire répond 0 à tout pour la Corse » (vrai par commune, faux par code postal).
- `taches/T0d.md` et les relevés `captures/T0d-entreprises*.txt`, `T0d-tableaux.txt` : anciens chiffres « annuaire ».

## Tests existants modifiés
- aucun

## Leçons écrites
Aucune : `docs/solutions/` est hors des fichiers que ce brief m'autorise à écrire. Leçon à écrire par l'orchestrateur, en deux phrases : dans l'API « Recherche d'entreprises », `total_results` compte des entreprises qui ont eu un établissement dans la commune, même fermé — compter les établissements ouverts un par un ; et `code_commune` rend 0 pour la Corse, `code_postal` répond.
