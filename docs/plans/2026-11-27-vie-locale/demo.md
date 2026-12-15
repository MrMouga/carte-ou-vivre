# Démo — vie locale
2026-12-15 · en attente de ta décision · Plan : [plan.md](plan.md) · Progression : [progress.md](progress.md) · Spec : [spec.md](../../specs/2026-11-27-vie-locale/spec.md)

> AC = critère d'acceptation de la spec ; Bloquant / Majeur / Mineur = gravité donnée par un relecteur neuf ; une preuve = capture ou sortie de commande, datée.

## Ce qui est construit
- **Les données (tâches 0a à 0c)** : pour chacune des 34 746 communes, six valeurs dans un nouveau fichier, `vie-locale.json`. Les commerces, les restaurants traditionnels et les services comptent ce que l'Insee recense dans la commune. La culture et les soins mesurent le temps en voiture, plus, pour les soins, l'accès aux professionnels selon la Drees. L'âge moyen vient du recensement 2023. Le fichier pèse 207 Ko compressé, sous la limite de 250 Ko. Ses sources sont figées et contrôlées par empreinte.
- **Le tableau de crédibilité (0d)** : 7 communes connues comparées à d'autres sources, valeur par valeur. 36 valeurs sont du même côté, 4 restent non tranchées et 2 sont de l'autre côté d'une pastille. Le 2026-11-28, tu as dit « continuer tel quel ». Le tableau : [credibilite-vie-locale.md](credibilite-vie-locale.md).
- **Les règles et l'adresse (tâche 1)** : chaque ligne cochée écarte les communes sous ton niveau. Les réglages s'écrivent dans l'adresse (`vie=commerces:75,restaurants:10,age:42`) ; un lien abîmé est nettoyé.
- **Le chargement (tâche 2)** : le fichier se charge après la carte, sans la retarder, avec un état de chargement, un état d'erreur et « Réessayer ».
- **La catégorie (tâche 3)** : « Vie locale » dans le panneau, six lignes de trois pastilles, au-dessus de « Mairie élue en 2026 ». Au téléphone, elle ajoute 333 px, sous la limite de 350 px.
- **Les filtres (tâche 4)** : la carte et la liste réagissent, le résumé replié compte les choix, et les trois mentions de sources sont en place en bureau comme au téléphone. La vitesse est sous celle de « Ville dense », comme tu l'as accepté le 2026-12-14.
- **La fiche (tâche 5)** : un bloc « Vie locale » en fin de fiche, avec six lignes (« Commerces : offre diversifiée (100) », « Restaurants : 42 »…) et la phrase des limites. Une commune écartée dit pourquoi, par exemple « Commerces 30 : sous ton niveau « Diversifiée » (75) ».
- **Le bout en bout (tâche 6)** : les 7 étapes de la spec passent sur les vraies données, en bureau et au téléphone, sans aucun correctif.
- **Après les tâches** : un nettoyage du code, sans effet sur ce que fait le site, puis deux corrections. La première suit ta décision sur les restaurants : la phrase des limites commence maintenant par « Commerces, restaurants traditionnels (hors restauration rapide) et services : … ». La seconde fiabilise un test.
- **Pour l'essayer** : http://localhost:4210/?loyer=2000&vie=commerces:75,restaurants:10,age:42 (568 communes). C'est la version construite, avec les vraies données. Cherche ensuite trois communes :
  - Saint-Véran, écartée : « Commerces 30 : sous ton niveau… » ;
  - Auch, qui passe, avec ses six lignes ;
  - Bompas, avec « Restaurants : aucun recensé » et la nouvelle phrase.

## Preuves
- Les 7 étapes, captures en bureau et au téléphone : `captures/T6-etape-1…7-1440x900*.jpg` et `-390x844*.jpg`. Exemples :
  - [étape 2, Saint-Véran écartée](captures/T6-etape-2-1440x900.jpg) ;
  - [étape 7, mentions au téléphone](captures/T6-etape-7-390x844.jpg).
- La catégorie : [téléphone, « Diversifiée » cochée](captures/T3-categorie-390x844-diversifiee.jpg) ; [bureau, catégorie entière](captures/T3-categorie-1440-entiere.png).
- La fiche : [Portmer, bloc « Vie locale »](captures/T5-fiche-portmer-1440x900-bloc.png) ; [Bompas avec la nouvelle phrase, bureau](captures/corrections-1-bompas-1440x900.jpg) et [téléphone](captures/corrections-1-bompas-390x844.jpg).
- Les données : [mesure-tache-0.md](mesure-tache-0.md), tous les contrôles à « ok ». Les comptes refaits sur le fichier servi sont égaux à ceux du calcul.
- **Les tests :**
  - Dernière suite complète, lancée par le vérificateur des corrections de 18:32 à 18:53, sur le code actuel : 527 tests unitaires et 569 tests navigateur verts. Deux rouges sont tombés au téléphone pendant le démarrage d'une sauvegarde ; relancés seuls, ils passent 3 fois sur 3. L'un est le test instable déjà connu ([sortie](captures/corrections-1-verif-suite.txt), [relances](captures/corrections-1-verif-relances.txt)).
  - La suite des relectures (14:19 → 14:33) avait 527 tests unitaires et 572 tests navigateur verts, 0 rouge ([sortie](captures/relecture-npm-test.txt)).

| AC | Ce qu'il vérifie | Passe |
|---|---|---|
| AC-1 | la catégorie : place, ordre des six lignes et des 18 pastilles, « Au moins » / « Sous », rien de coché | oui |
| AC-2 à AC-9 | chaque ligne filtre la liste (commerces, restaurants, services, culture, soins, âge, et plusieurs lignes avec la mairie) | oui |
| AC-10 | une commune sans chiffre : six « pas de chiffre », elle n'est pas écartée par une ligne non cochée | oui |
| AC-11 à AC-14 | le calcul des données : commerces et services, culture, soins, âge | oui |
| AC-15 | la fiche : bloc « Vie locale », six lignes, phrase des limites | oui |
| AC-16 | une adresse abîmée est nettoyée | oui |
| AC-17 | les trois mentions de sources, en bureau et au téléphone | oui |
| AC-18 | le fichier en retard : la carte et la liste s'affichent avant, la fiche dit « Chargement… » | oui |
| AC-19 | au téléphone, au toucher, dans l'onglet « Critères » | oui |
| AC-20 | le fichier servi : 34 746 communes, valeurs d'Auch, du Havre et des autres communes témoins | oui |

Les critères des tranches précédentes listés dans « Ne change pas » passent tous, d'après la relecture de conformité.

## Tests existants modifiés
- **Le test de l'erreur de chargement** (`vie-locale.spec.ts`, écrit en tâche 2) : sous le message d'erreur, il attendait « Mairie élue en 2026 » ; il attend maintenant « Commerces », parce que les six lignes passent devant la mairie (H211). Il vérifie toujours la mairie plus bas.
- **L'aide `sousChomage` des tests de services** (`services.spec.ts`) : elle lisait la fiche jusqu'à la fin. Elle s'arrête maintenant au titre « Vie locale », qui vient en fin de fiche. C'était prévu au plan, que tu as validé ; les valeurs attendues des services ne changent pas.
- **Les trois tests qui lisent la phrase des limites mot pour mot** (`vieLocale.test.ts`, une constante et une expression de `vie-locale.spec.ts`) : « restaurants » devient « restaurants traditionnels (hors restauration rapide) », suite à ta décision. Rien d'autre ne change dans ces tests.
- **Le test de la fiche de Montcher** (`vie-locale.spec.ts`) : il attend maintenant que les données de la vie locale soient arrivées avant de lire la fiche. Aucune valeur attendue ne change ; il échouait parfois à tort quand la machine était chargée.

## Décisions prises à ta place
Les visibles (la liste complète, avec les décisions techniques, est dans [progress.md](progress.md) → « Décisions prises à la place de Vincent ») :
- **Phrase des limites :** elle n'apparaît qu'avec les six lignes, pas pendant le chargement ni en erreur. J'ai lu le « toujours » de R69 comme « pour chaque commune », comme pour les services. Si c'est faux : une ligne à déplacer.
- **« (0) » seul sur sa ligne :** en bureau, « Services de proximité : aucun service recensé (0) » passe sur deux lignes, et « (0) » se retrouve seul. C'est laissé comme pour les services. Le relecteur de design compte que ça touche 43 % des fiches. Correction : une classe.
- **Les valeurs entre parenthèses d'AC-6, AC-8 et AC-9** (« Rhinval (67) 52 (78) ») expliquent pourquoi la commune passe. Elles se lisent dans la fiche, pas dans la liste, qui ne change pas (D2).
- **Les trois mentions** sont placées après « Temps d'accès aux services… », avant « Gares grandes lignes », avec une espace ordinaire avant « : », comme les autres. Au téléphone, un « : » peut donc commencer une ligne.
- **L'aspect de la catégorie :** noms de la taille et de la couleur de ceux de « Services », « Au moins » et « Sous » en petit gris sous le nom. Pendant le chargement, la catégorie n'affiche aucun message. En erreur, le message est sous le titre, au-dessus de la mairie.
- **Bordeaux a 99 en culture, et non 100 :** la moitié de ses habitants est à 11 min de son conservatoire. C'est conforme à R66.

## Relectures
- **Conformité à la spec** ([review-spec.md](review-spec.md)) : 0 Bloquant, 1 Majeur, 2 Mineurs. Les 20 critères ont chacun un vrai test qui passe, et les 35 preuves relues existent et sont bien datées.
  - Le Majeur : la page disait « Restaurants » alors que seuls les restaurants traditionnels sont comptés. 181 villes de 2 000 habitants ou plus avaient « aucun recensé » alors qu'elles ont des restaurants rapides. **Corrigé** selon ta décision : la phrase des limites le dit.
  - Fait nouveau : la part des restaurants traditionnels va de 35 % dans les Ardennes à 64 % en Savoie.
- **Essai dans le navigateur** ([qa.md](qa.md)) : 0 Bloquant, 0 Majeur, 5 Mineurs. Tout est conforme en bureau, au téléphone, à 375 × 548 au toucher et au clavier, textes exacts compris.
- **Design** ([review-design.md](review-design.md)) : 0 Bloquant, 0 Majeur, 5 Mineurs. Les motifs de « Services » sont bien repris. Les contrastes sont de 5,95:1 ou plus, et les cases font 44 px de haut.
- **Corrigé aussi** : le test de Montcher, qui échouait parfois à tort.
- **Laissés pour toi** : les 12 Mineurs ci-dessous, avec ma recommandation.

| Mineur | Ma recommandation |
|---|---|
| « Limitée / Satisfaisante / Diversifiée » ne disent pas que c'est un minimum ; Restaurants et Âge ont « Au moins » / « Sous », les quatre autres lignes rien (design m1) | Ajouter « Au moins » sous les quatre autres noms. Coût : AC-1 à amender, 30 min. |
| « (0) » seul sur sa ligne dans 43 % des fiches en bureau (design m3) | Corriger, une classe. |
| « Mairie élue en 2026 » ressemble à un sous-titre (12 px gris) sous six noms de réglage (design m4) | Corriger, une classe. |
| Après « Réessayer », avec `vie` dans l'adresse, le focus tombe sur le corps de la page (qa, WCAG 2.4.3) | Corriger si c'est propre à la vie locale ; sinon, le noter pour toute la page. |
| En bureau, la catégorie occupe 83 % de la hauteur visible du panneau (design m2, déjà connu) | Accepter. |
| Le bloc de la fiche n'est pas visible à l'ouverture (design m5, conséquence de H221) | Accepter. |
| « Réessayer » ressemble à du texte gris, sans forme de bouton (qa) | Accepter : c'est celui de « Services ». |
| Aucun message dans le panneau pendant le chargement (qa) | Accepter : c'est ma décision ci-dessus. |
| Île-de-Sein : « pas de chiffre » sans explication (qa) | Accepter : 4 à 7 communes, toutes des îles ou presque. |
| Erreurs 404 de l'estompage de l'IGN et de `favicon.ico` (qa) | Hors tranche, déjà suivi dans STATE.md. |
| `vieLocale.ts` : exports inutiles, deux types identiques (spec) | Plus tard : sans effet pour l'utilisateur. |
| Deux composants de « Services » servent aussi la vie locale, mais leur nom ne le dit plus (spec) | Plus tard. |

## À juger maintenant (retours notés pendant la construction)
| Retour | Ma recommandation |
|---|---|
| La culture filtre peu : « Limitée » ne retire que 199 communes, 99 % ont 30 ou plus (D6) | Garder pour l'instant ; changer les paliers, c'est une nouvelle spec. |
| Culture à 100 dans 23 villages de moins de 500 habitants, collés à une ville | Garder : conforme à D6, confirmé par les temps de l'IGN. |
| Un coiffeur sans salon donne 20 points de services (Prats-de-Sournia) | Garder (R65). |
| Deux cas douteux, Curel et Partinello, et trois retraits proposés (Curel, Mont-Saint-Michel, Champniers) | Ne rien retirer sans preuve. |
| Le site ne voit pas les fermetures depuis 2025 (boucherie de Champniers…) | Garder : la phrase dit déjà « sans savoir s'ils sont ouverts ». |
| Le Mont-Saint-Michel : 9 restaurants sur le site, 10 ouverts dans l'Annuaire des entreprises | Garder. |
| Le Nord et l'Est perdent plus de restaurants (35 % de traditionnels dans les Ardennes, 64 % en Savoie) | Juger si la phrase suffit. |
| La phrase des limites absente en chargement et en erreur (R69 « toujours ») | Garder, comme les services. |
| Un « : » en début de ligne au téléphone dans les mentions | Corriger, une ligne pour tout le bloc. |
| Le test protégé `telephone-feuille.spec.ts:341` échoue à tort environ 1 fois sur 17, depuis avant la tranche | Le corriger : une ligne dans un critère protégé, il faut ton oui. |
| La vitesse : la limite de H163 est à réécrire « pas plus lent que « Ville dense », mesuré le même jour » | Écrire dans la spec à l'acceptation (déjà décidé le 2026-12-14). |
| Soins : la moitié « Drees » n'est comparée à aucune autre source | Garder, à dire dans « Non vérifié ». |

## Non vérifié
- Aucun vrai téléphone ni lecteur d'écran (VoiceOver) : le téléphone est émulé dans Chromium, avec WebGL logiciel.
- La vitesse est mesurée avec un processeur ralenti 4 fois dans l'émulateur, pas sur un vrai téléphone.
- La moitié « Drees » de la note de soins n'est recoupée par aucune source qui mesure la même chose.
- Les parts de restauration rapide par département viennent du relecteur de conformité ; je ne les ai pas recomptées.
- Rien n'est en ligne : le site public sert toujours `ee0f48f`. Rien n'est poussé.

## Coût
- **Durée :** du 2026-11-27 à 20:51 au 2026-12-15 à 19:05, en six sessions de travail. Les longues pauses sont des attentes : ta réponse, la machine en veille, les limites d'usage.
- **Agents :** environ 37 agents, constructeurs, vérificateurs et relecteurs, pour au moins 8 millions de jetons. Certains agents coupés n'ont pas donné leur compte.
- **Détours :** 16 agents coupés ou arrêtés sans réponse (réseau, veille, limite d'usage de 5 heures, limite de tours). Chaque fois, leur travail a été gardé et repris par un agent neuf.
- Trois suites ont eu des rouges dus à la charge de la machine :
  - en tâche 2, un agent tournait en parallèle ;
  - en corrections 1, chez le constructeur, pendant ton appel vidéo et une sauvegarde ;
  - en corrections 1 aussi, chez le vérificateur, quand une sauvegarde a démarré.

  Relancés un par un, tous ces rouges passent.
- **Arrêts pour te demander :** trois, en 0d (crédibilité), en tâche 4 (vitesse) et après les relectures (restaurants).
